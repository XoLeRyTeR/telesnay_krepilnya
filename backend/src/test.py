import heapq

a, b, n = map(int, input().split())
v = [tuple(map(int, input().split())) for _ in range(n)]

v.sort(key=lambda p: p[0] - p[1], reverse=True)

NEG = -10**18

pref = [NEG] * (n + 1)
suf = [NEG] * (n + 1)

pq = []
s = 0
if a == 0:
    pref[0] = 0

for i in range(n):
    heapq.heappush(pq, v[i][0])
    s += v[i][0]
    if len(pq) > a:
        s -= heapq.heappop(pq)
    if len(pq) == a:
        pref[i + 1] = s

if a == 0:
    for i in range(n + 1):
        pref[i] = 0

pq = []
s = 0
if b == 0:
    suf[n] = 0

for i in range(n - 1, -1, -1):
    heapq.heappush(pq, v[i][1])
    s += v[i][1]
    if len(pq) > b:
        s -= heapq.heappop(pq)
    if len(pq) == b:
        suf[i] = s

if b == 0:
    for i in range(n):
        suf[i] = 0

ans = 0
for i in range(n + 1):
    if pref[i] > NEG and suf[i] > NEG:
        ans = max(ans, pref[i] + suf[i])

print(ans)