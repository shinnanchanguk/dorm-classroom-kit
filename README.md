# dorm-classroom-kit

도름스(DoRms) 교실동의 **내 교실을 코드로 꾸미는 공개 킷**입니다.

도름스에서 채널을 열면 픽셀 교실이 하나 생겨요. 이 킷은 그 교실의 배치를 담는
`classroom.json` 규격과 검증 도구를 제공합니다. 완성한 파일을 도름스의
"교실 꾸미기 → 스펙 올리기"에 제출하면, 검토를 거쳐 내 교실에 그대로 반영됩니다.

## 이렇게 쓰세요 (내 AI와 함께)

1. 이 레포(또는 이 README 전체)를 내 AI(클로드, 챗GPT 등)에게 줍니다.
2. "내 교실을 아늑한 서재 느낌으로 꾸며줘. classroom.json 으로 만들어줘"처럼 부탁합니다.
3. AI가 만든 `classroom.json` 을 로컬에서 검증합니다.

   ```bash
   node validate.mjs classroom.json
   ```

4. 도름스에 로그인해 **내 교실 → 교실 꾸미기 → 스펙 올리기**에서 `classroom.json` 을 올립니다.
   직접 그린 PNG가 있으면 같은 화면에서 함께 올립니다(파일 이름 = 에셋 키, 예: `myart.png`).
5. 첫 제출은 운영 검토 뒤 반영되고, 한 번 승인된 교실은 다음 제출부터 바로 반영됩니다.
   제출은 하루 3번까지예요.

## classroom.json 규격 (version 1)

```json
{
  "version": 1,
  "layout": {
    "floor": "wood",
    "wall": "wainscot",
    "items": [
      { "key": "bookshelf", "x": 2, "y": 3, "rot": 45 },
      { "key": "custom:myart", "x": 5, "y": 1 }
    ]
  },
  "customAssets": [
    { "key": "myart", "file": "assets/myart.png", "w": 1, "h": 2, "license": "self", "credit": "내가 그림" }
  ],
  "pins": [
    { "slot": "blackboard", "type": "post", "id": "00000000-0000-0000-0000-000000000000" },
    { "slot": "desk:1", "type": "app", "id": "00000000-0000-0000-0000-000000000000" }
  ]
}
```

### layout

- `floor` (선택): `wood` `office` `parquet` `checker` `lounge` `meeting` `dark` `concrete` `plain` `sand`
- `wall` (선택): `wainscot` `cream` `charcoal` `diamond`
- `items`: 최대 200개. 교실 내부는 **12x8 칸**이라 `x` 는 0~11, `y` 는 0~7.
  `rot` 는 45도 단위(0~315, 생략하면 0).
- `key` 는 카탈로그 아이템 키(아래 목록) 또는 `custom:{에셋키}`.
- 카탈로그 아이템에는 도름 가격(잔액에서 차감)과 누적 도름 잠금이 있어요.
  이미 산 아이템은 다시 결제되지 않고, 잔액이 모자라면 제출이 거절됩니다.

### customAssets (직접 그린 픽셀아트)

- 최대 20개, PNG 개당 **256KB 이하**, **96x96 이하**, 가로·세로 모두 **32px 배수**.
- `key` 는 영문 소문자·숫자·하이픈·언더스코어 1~32자.
- 제출할 때 PNG 파일 이름을 `{key}.png` 로 맞춰 함께 올립니다.
- 내 교실 안에서만 보여요(다른 교실에 영향 없음).

### pins (콘텐츠 진열)

칠판·책상·액자는 평소 자동으로 채워져요. 특정 콘텐츠를 앞세우고 싶을 때만 씁니다.

- `blackboard` 슬롯: 내 교실(채널) 글 1개 (`type: "post"`)
- `desk:1` ~ `desk:9` 슬롯: 내가 만든 앱 (`type: "app"`)
- `frame:1` ~ `frame:9` 슬롯: 내가 올린 자료 (`type: "resource"`)
- `id` 는 도름스 콘텐츠의 UUID. 내 것이 아닌 콘텐츠는 거절됩니다.

### 카탈로그 아이템 키

가구: `bookshelf` `teatable` `sofa` `armchair` `bed` `wardrobe` `tansu` `roundtable` `locker`
조명: `lamp` `tablelamp` `floorlamp` `lantern` `candle` `wallcandle` `studiolight`
식물·소품: `plant` `succulent` `pottedtree` `palm` `bonsai` `vase` `clock` `globe` `teddybear` `fruitbasket` `standmirror` `tv`
벽·바닥 소품: `rug` `curtain` `poster` `frame` `window`
기념일: `xmas_tree` `xmas_wreath` `xmas_stocking` `xmas_gift` `xmas_fireplace` `xmas_nutcracker` `xmas_reindeer` `xmas_lights` `hw_pumpkin` `hw_ghost` `hw_cauldron` `hw_tombstone` `hw_batgarland` `party_balloon` `party_bunting` `party_cake` `harvest_moon` `lunar_table` `lunar_cushion`
취미: `piano` `jukebox` `drumkit` `radio` `speaker` `discoball` `djbooth`
펫: `pet_cat` `pet_butterfly` `fishtank`

## 파일

- `classroom.schema.json` — JSON Schema(도구용). 서버 검증과 같은 규칙입니다.
- `validate.mjs` — 로컬 검증 스크립트(node 단독, 의존성 없음).
- `examples/` — 바로 고쳐 쓸 수 있는 템플릿 2개.

## 안전 규칙

- 제출된 스펙은 서버가 다시 전부 검증합니다(키 화이트리스트, 좌표, PNG 용량·크기, 콘텐츠 소유권).
- 스펙은 **내 교실에만** 적용됩니다. 채널 id 는 서버가 로그인 계정 기준으로 강제합니다.
- 부적절한 이미지는 반려되고, 커뮤니티 규칙 위반은 제재 대상이 됩니다.
