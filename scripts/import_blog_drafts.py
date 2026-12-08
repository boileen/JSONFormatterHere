"""Import the supplied DOCX articles as unpublished, plain-text draft blocks.

This reads the original files without modifying them. Generated content is not
publication approval: examples, claims and internal links still need review.
"""
import csv
import json
import re
import zipfile
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'JSONFormatterHere-100-SEO-Articles' / 'JSONFormatterHere'
DEST = ROOT / 'src' / 'content' / 'blog-drafts.json'
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'


def paragraph_text(paragraph):
    parts = []
    for node in paragraph.iter():
        if node.tag == W + 't':
            parts.append(node.text or '')
        elif node.tag == W + 'tab':
            parts.append('\t')
        elif node.tag in (W + 'br', W + 'cr'):
            parts.append('\n')
    return ''.join(parts).strip()


def read_docx(path, title):
    with zipfile.ZipFile(path) as archive:
        root = ET.fromstring(archive.read('word/document.xml'))
    body = root.find(W + 'body')
    blocks = []
    started = False
    metadata_found = False
    for child in body:
        if child.tag != W + 'p':
            if child.tag == W + 'tbl':
                raise ValueError(f'{path.name}: table needs manual import')
            continue
        text = paragraph_text(child)
        if not text:
            continue
        if text == 'Publishing metadata':
            metadata_found = True
            break
        if not started:
            if text == title:
                started = True
            continue
        style = child.find(f'{W}pPr/{W}pStyle')
        style_name = style.get(W + 'val', '') if style is not None else ''
        kind = 'heading' if style_name.startswith('Heading') else 'paragraph'
        blocks.append({'type': kind, 'text': text})
    if not started or not metadata_found or not blocks:
        raise ValueError(f'{path.name}: missing article title, content or metadata boundary')
    return blocks


def main():
    with (SOURCE / 'Publishing-map.csv').open(encoding='utf-8-sig', newline='') as handle:
        rows = list(csv.DictReader(handle))
    files = sorted(SOURCE.glob('[0-9][0-9][0-9]-*.docx'))
    if len(rows) != 100 or len(files) != 100:
        raise ValueError(f'Expected 100 map rows and 100 documents; found {len(rows)} and {len(files)}')
    by_id = {int(path.name[:3]): path for path in files}
    if len(by_id) != 100:
        raise ValueError('Duplicate document IDs')
    drafts = []
    for row in rows:
        article_id = int(row['ID'])
        path = by_id[article_id]
        slug = urlparse(row['Proposed URL']).path.strip('/').removeprefix('blog/')
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', slug):
            raise ValueError(f'Invalid slug for article {article_id}: {slug}')
        drafts.append({
            'id': article_id, 'slug': slug, 'title': row['H1'], 'category': row['Cluster'],
            'description': row['Meta description'], 'seoTitle': row['SEO title'],
            'keywordCandidate': row['Primary keyword (candidate)'],
            'proposedInternalTargets': [url.strip() for url in row['Internal targets'].split(';') if url.strip()],
            'sourceFile': path.name, 'status': 'draft', 'blocks': read_docx(path, row['H1']),
        })
    if len({draft['slug'] for draft in drafts}) != 100:
        raise ValueError('Duplicate article slugs')
    DEST.parent.mkdir(parents=True, exist_ok=True)
    DEST.write_text(json.dumps(drafts, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Imported {len(drafts)} unpublished drafts into {DEST.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
