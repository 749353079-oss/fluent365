#!/usr/bin/env python3
"""批量为 Fluent365 教材文本生成真人语音 mp3，可断点续跑。
输出: app/public/audio/<md5>.mp3 + app/src/data/audioMap.json
"""
import agent_gw
import hashlib
import json
import os
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # app/
WS = os.path.dirname(ROOT)
TEXTS = os.path.join(WS, ".tmp-audio", "texts.json")
OUT_DIR = os.path.join(ROOT, "public", "audio")
MAP_PATH = os.path.join(ROOT, "src", "data", "audioMap.json")
VOICE = "zh_female_tianxinxiaomei_emo_v2_mars_bigtts"
WORKERS = 4

os.makedirs(OUT_DIR, exist_ok=True)
client = agent_gw.AgentGwClient()


def fname(text: str) -> str:
    return hashlib.md5(text.encode("utf-8")).hexdigest()[:16] + ".mp3"


def gen_one(text: str) -> tuple[str, str | None]:
    """返回 (text, 文件名 or None)"""
    fn = fname(text)
    path = os.path.join(OUT_DIR, fn)
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        return text, fn
    for attempt in range(3):
        try:
            r = client.tools.generate_speech(text, voice_id=VOICE)
            url = r.json()["media"]["url"]
            tmp = path + ".tmp"
            urllib.request.urlretrieve(url, tmp)
            if os.path.getsize(tmp) < 1000:
                raise RuntimeError("file too small")
            os.replace(tmp, path)
            return text, fn
        except Exception as e:
            if attempt == 2:
                return text, None
            time.sleep(1.5 * (attempt + 1))


def main():
    texts = json.load(open(TEXTS))
    amap = {}
    if os.path.exists(MAP_PATH):
        amap = json.load(open(MAP_PATH))
    todo = [t for t in texts if not (t in amap and os.path.exists(os.path.join(OUT_DIR, amap[t])))]
    print(f"total={len(texts)} done={len(texts)-len(todo)} todo={len(todo)}", flush=True)
    ok = fail = 0
    t0 = time.time()
    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        futs = {ex.submit(gen_one, t): t for t in todo}
        for f in as_completed(futs):
            text, fn = f.result()
            if fn:
                amap[text] = "audio/" + fn
                ok += 1
            else:
                fail += 1
                print("FAIL:", text[:60], flush=True)
            if (ok + fail) % 50 == 0:
                json.dump(amap, open(MAP_PATH, "w"), ensure_ascii=False)
                print(f"progress {ok+fail}/{len(todo)} elapsed={time.time()-t0:.0f}s", flush=True)
    json.dump(amap, open(MAP_PATH, "w"), ensure_ascii=False)
    print(f"DONE ok={ok} fail={fail} mapped={len(amap)}", flush=True)


if __name__ == "__main__":
    main()
