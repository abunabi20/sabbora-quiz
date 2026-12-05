# يضيف درسًا تدريبيًا (مسودة) إلى Firestore مباشرة. يُشغَّل من Cloud Shell:
# python3 add_lesson.py lesson-jumu.json
import json, sys, subprocess, urllib.request, random, string
def val(v):
    if v is None: return {"nullValue": None}
    if isinstance(v, bool): return {"booleanValue": v}
    if isinstance(v, int): return {"integerValue": str(v)}
    if isinstance(v, float): return {"doubleValue": v}
    if isinstance(v, str): return {"stringValue": v}
    if isinstance(v, list): return {"arrayValue": {"values": [val(x) for x in v]}}
    if isinstance(v, dict): return {"mapValue": {"fields": {k: val(x) for k, x in v.items()}}}
    raise TypeError(type(v))
d = json.load(open(sys.argv[1], encoding="utf-8"))
tok = subprocess.check_output(["gcloud", "auth", "print-access-token"]).decode().strip()
did = "".join(random.choice(string.ascii_lowercase + string.digits) for _ in range(16))
url = "https://firestore.googleapis.com/v1/projects/sabbora-quiz/databases/(default)/documents/lessons?documentId=" + did
req = urllib.request.Request(url, data=json.dumps({"fields": {k: val(x) for k, x in d.items()}}).encode(), headers={"Authorization": "Bearer " + tok, "Content-Type": "application/json", "x-goog-user-project": "sabbora-quiz"}, method="POST")
r = json.load(urllib.request.urlopen(req))
print("OK", r["name"].split("/")[-1], d["title"])
