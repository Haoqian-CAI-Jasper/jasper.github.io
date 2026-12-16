#!/usr/bin/env python3
"""把已经保存输出的 Notebook 转成无外部脚本的静态 HTML，不执行代码。"""
import argparse
from pathlib import Path

from bs4 import BeautifulSoup
from nbconvert import HTMLExporter

parser = argparse.ArgumentParser()
parser.add_argument("source", type=Path)
parser.add_argument("target", type=Path)
args = parser.parse_args()
html, _ = HTMLExporter(template_name="lab", embed_images=True).from_filename(str(args.source))
page = BeautifulSoup(html, "html.parser")
for element in page.select("script,link,iframe,object,embed,base,meta[http-equiv]"):
    element.decompose()
for element in page.find_all(True):
    for attr in list(element.attrs):
        if attr.startswith("on"):
            del element[attr]
    if element.name == "img" and not element.get("alt"):
        element["alt"] = "Notebook output"
policy = page.new_tag("meta")
policy["http-equiv"] = "Content-Security-Policy"
policy["content"] = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:; base-uri 'none'; form-action 'none'"
page.head.insert(0, policy)
args.target.parent.mkdir(parents=True, exist_ok=True)
args.target.write_text(str(page), encoding="utf-8")
