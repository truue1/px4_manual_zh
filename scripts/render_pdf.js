#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const { htmlFile, pdfFile } = require('./volumes');
const input = path.resolve(process.argv[2] || htmlFile);
const output = path.resolve(process.argv[3] || pdfFile);
const executablePath = process.env.PX4_CHROMIUM || [chromium.executablePath(), '/usr/bin/chromium', '/tmp/rotation-chromium/chrome-linux/chrome'].find(filename => fs.existsSync(filename));

if (!fs.existsSync(input)) throw new Error(`HTML input does not exist: ${input}`);
if (!executablePath || !fs.existsSync(executablePath)) throw new Error('Set PX4_CHROMIUM to the Chromium executable.');

async function inspect(data, contents, verify) {
  const pdfjs = await import(pathToFileURL(require.resolve('pdfjs-dist/legacy/build/pdf.mjs')).href);
  const document = await pdfjs.getDocument({ data: new Uint8Array(data) }).promise;
  try {
    const destinations = await document.getDestinations();
    const pageNumbers = {};
    for (const id of contents.chapters) {
      assert.ok(destinations[id], `Chapter missing from PDF: ${id}`);
      pageNumbers[id] = 1 + await document.getPageIndex(destinations[id][0]);
    }
    if (!verify) return pageNumbers;
    const outline = await document.getOutline();
    assert.equal(outline.length, contents.chapters.length + 2);
    const internal = new Set();
    const external = new Set();
    let jumps = 0;
    let urls = 0;
    const tocPage = 1 + await document.getPageIndex(destinations['book-toc'][0]);
    const tocEntries = new Set();
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number);
      for (const link of await page.getAnnotations()) {
        if (link.subtype !== 'Link') continue;
        if (link.dest) {
          const destination = destinations[link.dest];
          assert.ok(destination, `Broken destination on page ${number}: ${link.dest}`);
          assert.ok(await document.getPageIndex(destination[0]) >= 0);
          internal.add(link.dest);
          if (number === tocPage) tocEntries.add(link.dest);
          jumps++;
        } else {
          assert.match(link.url || '', /^(?:https?:\/\/|mailto:[^\s@]+@[^\s@]+$)/, `Invalid external link on page ${number}`);
          external.add(new URL(link.url).href);
          urls++;
        }
      }
    }
    assert.deepEqual([...tocEntries], contents.chapters, 'TOC must fit on one page and link to every chapter');
    for (const id of contents.internal) assert.ok(internal.has(id), `Internal link lost: ${id}`);
    for (const url of contents.external) assert.ok(external.has(url), `External link lost: ${url}`);
    console.log(`${document.numPages} pages, ${contents.chapters.length} chapters, ${contents.images} images, ${jumps} internal and ${urls} external PDF link regions (${external.size} distinct URLs).`);
    return pageNumbers;
  } finally {
    await document.destroy();
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const page = await browser.newPage();
    await page.emulateMedia({ media: 'print' });
    await page.goto(pathToFileURL(input).href, { waitUntil: 'load' });
    const contents = await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, image => image.decode()));
      for (const image of document.querySelectorAll('img[src^="data:image/gif;"]')) {
        const response = await fetch(image.src);
        const decoder = new ImageDecoder({ data: await response.arrayBuffer(), type: 'image/gif' });
        await decoder.tracks.ready;
        const frameIndex = decoder.tracks.selectedTrack.frameCount - 1;
        const { image: frame } = await decoder.decode({ frameIndex });
        const canvas = document.createElement('canvas');
        canvas.width = frame.displayWidth;
        canvas.height = frame.displayHeight;
        canvas.getContext('2d').drawImage(frame, 0, 0);
        frame.close();
        decoder.close();
        image.src = canvas.toDataURL();
        await image.decode();
      }
      const ids = Array.from(document.querySelectorAll('[id]'), node => node.id);
      if (new Set(ids).size !== ids.length) throw new Error('Duplicate HTML destination');
      const internal = new Set();
      const external = new Set();
      for (const link of document.links) {
        if (link.getAttribute('href').startsWith('#')) {
          const id = decodeURIComponent(link.hash.slice(1));
          if (!document.getElementById(id)) throw new Error(`Missing target: ${id}`);
          internal.add(id);
        } else {
          external.add(link.href);
        }
      }
      return { chapters: Array.from(document.querySelectorAll('.chapter'), node => node.id), images: document.images.length, internal: [...internal], external: [...external] };
    });
    const options = {
      format: 'A4',
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
      outline: true,
    };
    const numbers = await inspect(await page.pdf(options), contents, false);
    await page.evaluate(pages => {
      for (const entry of document.querySelectorAll('.entry')) entry.querySelector('b').textContent = pages[entry.hash.slice(1)];
    }, numbers);
    const pdf = await page.pdf(options);
    assert.deepEqual(await inspect(pdf, contents, true), numbers, 'Pagination changed during TOC update');
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, pdf);
  } finally {
    await browser.close();
  }
  console.log(`Wrote ${output} (${fs.statSync(output).size} bytes).`);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
