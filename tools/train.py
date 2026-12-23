"""Rebuild with python3 tools/train.py (Python 3, scikit-learn, Node 18+, pdftotext).
No network access or credentials are needed. Train only on material approved for publication.
"""
import json
from html.parser import HTMLParser
from pathlib import Path
from subprocess import check_output
import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.preprocessing import normalize
from sklearn.svm import LinearSVC
from facts import facts, links, projects, technologies

root = Path(__file__).resolve().parents[1]
examples = []
def add(key, text):
    examples.append((key, text))

for key, item in facts.items():
    for q in item['examples']:
        add(key, q)
    if key not in ('unknown','thanks','hello'):
        add(key, item['text'])
    assert all(ref in links for ref in item['sources'])

# Keep topic labels tied to the published PDF. Stop on unexpected section changes.
resume = check_output(['pdftotext','-layout',str(root/'Amrit-Gupta-Resume.pdf'),'-'], text=True)
def section(start, end):
    return ' '.join(resume.split(start,1)[1].split(end,1)[0].split())
for key, start, end in [
    ('bio','Summary','Education'),('education','Education','Experience'),
    ('internship','Experience','Selected Projects'),('cardpay','Selected Projects','VIZOR'),
    ('vizor.lead','VIZOR','Folio'),('folio','Folio','Technical Skills'),
    ('languages','Languages','Web and mobile'), ('front','Web and mobile','Backend and data'),
    ('server','Backend and data','Tools and APIs'),('tools','Tools and APIs','Security tools'),
    ('securitytools','Security tools','Certifications and Training')]:
    add(key, section(start,end))
for line in resume.split('Certifications and Training')[1].split('•'):
    if line.strip(): add('credentials',line)

class ProjectText(HTMLParser):
    name = None
    capturing = False
    def handle_starttag(self,tag,attrs):
        if tag=='article': self.name=dict(attrs).get('data-id')
        if tag=='p' and dict(attrs).get('class')=='story': self.capturing=True
    def handle_data(self,data):
        if self.name and self.capturing: add(self.name,data)
    def handle_endtag(self,tag):
        if tag=='p': self.capturing=False
        if tag=='article': self.name=None

ProjectText().feed((root/'index.html').read_text())
for key, project in projects.items():
    assert key in links and project['demo'] in links
    add(key, project['purpose'])
for label, uses in technologies.values():
    assert set(uses) <= set(projects)
# Word, phrase, and subword features support short questions and spelling variation.
preprocess = """
import {readFileSync} from 'node:fs';
import {tokenize,features} from './assistant/words.mjs';
console.log(JSON.stringify(JSON.parse(readFileSync(0,'utf8')).map(s=>features(tokenize(s)))));
"""
data=json.loads(check_output(['node','--input-type=module','-e',preprocess], cwd=root,
    input=json.dumps([q for _,q in examples]),text=True))
vec=DictVectorizer()
x=normalize(vec.fit_transform(data))
clf=LinearSVC(C=3.0,random_state=0,dual=True,max_iter=4000)
clf.fit(x,[k for k,_ in examples])
# Sparse, quantized linear decision functions for fast inference in plain JS.
coeffs={}
for i,name in enumerate(vec.feature_names_):
    weights=np.rint(clf.coef_[:,i]*1000).astype(int)
    coeffs[name]=[int(n) for idx in np.flatnonzero(abs(weights)>=8) for n in (idx,weights[idx])]
result={'labels':clf.classes_.tolist(), 'bias':np.rint(clf.intercept_*1000).astype(int).tolist(),
    'coefficients':coeffs, 'facts':{k:[v['text'],v['sources']] for k,v in facts.items()}, 'links':links,
    'projects':projects, 'technologies':technologies}
target=root/'assistant/model.json'
target.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(examples),'samples,',len(facts),'topics,',len(coeffs),'features,',target.stat().st_size,'bytes')
