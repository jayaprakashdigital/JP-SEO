#!/bin/bash
# Daily refresh: SerpBear SC cache + GSC panel OAuth token
cd /root
python3 /root/populate_sc_cache.py >> /root/sc_cache_refresh.log 2>&1
