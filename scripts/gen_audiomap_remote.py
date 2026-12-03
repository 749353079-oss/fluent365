#!/usr/bin/env python3
"""为教材文本生成语音 CDN 地址映射（不下载文件），可断点续跑。
输出: app/src/data/audioMap.json  {文本: 语音URL}
"""
import agent_gw
import json
import os
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # app/
WS = os.path.dirname(ROOT)
TEXTS = os.path.join(WS, ".tmp-audio", "texts.json")
MAP_PATH = os.path.join(ROOT, "src", "data", "audioMap.json")
VOICE = "zh_female_tianxinxiaomei_emo_v2_mars_bigtts"
WORKERS = 4

client = agent_gw.AgentGwClient()


def gen_url(text: str):
    for attempt in range(3):
        try:
            r = client.tools.generate_speech(text, voice_id=VOICE)
            return text, r.json()["media"]["url"]
        except Exception:
            if attempt == 2:
                return text, None
            time.sleep(1.5 * (attempt + 1))


def main():
    texts = json.load(open(TEXTS))
    amap = {}
    if os.path.exists(MAP_PATH):
        amap = json.load(open(MAP_PATH))
        # 丢弃本地文件映射，只保留 URL 映射
        amap = {k: v for k, v in amap.items() if v.startswith("http")}
    todo = [t for t in texts if t not in amap]
    print(f"total={len(texts)} done={len(texts)-len(todo)} todo={len(todo)}", flush=True)
    ok = fail = 0
    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        futs = {ex.submit(gen_url, t): t for t in todo}
        for f in as_completed(futs):
            text, url = f.result()
            if url:
                amap[text] = url
                ok += 1
            else:
                fail += 1
                print("FAIL:", text[:60], flush=True)
            if (ok + fail) % 100 == 0:
                json.dump(amap, open(MAP_PATH, "w"), ensure_ascii=False)
                print(f"progress {ok+fail}/{len(todo)}", flush=True)
    json.dump(amap, open(MAP_PATH, "w"), ensure_ascii=False)
    print(f"DONE ok={ok} fail={fail} mapped={len(amap)}", flush=True)


if __name__ == "__main__":
    main()
