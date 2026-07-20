# experience.json — 교실 체험 코스 규격 (version 1)

도름스(DoRms) 도름스쿨에서 채널을 열면 픽셀 교실이 하나 생겨요. `experience.json` 은 그
교실 안에 **방문자가 겪을 체험 코스**를 담는 규격입니다. 방문자가 교실을 돌아다니며
오브젝트에 다가가거나 눌러 보면, 대사가 나오고, 숨은 오브젝트가 나타나고, 선택지로
갈림길이 생기고, 주인의 앱·글·자료가 열립니다(전시 투어나 미니 어드벤처처럼).

완성한 코드를 도름스쿨 **내 교실 → 꾸미기 안내 → 교실 체험 코스 만들기**에 붙여넣으면
바로 게시됩니다. 게시 1회에 5도름, 하루 5번까지. 내리기(삭제)는 무료예요.

- 전부 선언형입니다. 스크립트·HTML 은 쓸 수 없고, 아래 화이트리스트 오브젝트·액션만 조립해요.
- 픽셀 교실의 가구 배치는 별도 규격 `classroom.json`([README](README.md))을 씁니다. 체험
  코스는 기존 가구·활동 배치와 같은 교실에 공존해요.
- 방문자의 진행 상태는 그 방문자 화면에만 있어요. 교실에 들어올 때마다 처음부터 새로 시작합니다.

## 이렇게 쓰세요 (내 AI와 함께)

1. 도름스쿨의 **꾸미기 안내** 창에서 "프롬프트 복사"를 누릅니다. 프롬프트에 이 규격 요약과
   오브젝트 목록, **내 글·앱·자료 목록(id+제목)** 이 함께 담겨 있어요.
2. 내 AI(클로드, 챗GPT 등)에 붙여넣고, 마지막 줄에 원하는 체험 컨셉을 적습니다.
3. AI가 만들어 준 JSON 코드블록을 그대로 붙여넣고 게시합니다.

서버가 게시 때 다시 검증합니다: 스키마·오브젝트/액션 화이트리스트·open 이 여는 콘텐츠가
전부 **본인 것**인지(남의 글·앱은 거절). 통과한 것만 반영돼요.

## 최상위 형태

```json
{
  "version": 1,
  "objects": [ ... ],
  "steps": [ ... ]
}
```

## objects (상호작용 오브젝트, 1~12개)

```json
{ "id": "sign1", "sprite": "alphabetchart", "x": 5, "y": 2, "label": "안내판", "hidden": false }
```

- `id`: 영문 소문자·숫자·하이픈·언더스코어 1~16자. 겹치면 안 돼요.
- `sprite`: 교실 카탈로그 키(README 의 가구 60종) 또는 활동 도트 5종
  `tv`(앱 느낌) `frame`(글) `guestnote`(자료) `alphabetchart`(토픽·안내판) `poster`(댓글·포스터).
- `x`(0~11) · `y`(0~7): 교실 내부 12x8 칸. 기존 가구와 겹치지 않게 흩어 놓으세요.
- `label`(선택, 24자): 오브젝트 위 작은 이름표.
- `hidden`(선택): `true` 면 처음엔 안 보이고 `reveal` 액션으로 등장해요.

## steps (체험 흐름, 1~20단계)

1단계부터 순서대로 진행되고, `choice` 로만 다른 단계로 건너뜁니다.
지금 차례인 단계의 `trigger` 만 살아 있어요.

```json
{ "trigger": { "kind": "approach", "object": "sign1" }, "actions": [ ... ] }
```

- `trigger.kind`: `approach`(방문자가 그 오브젝트에 다가가면) 또는 `interact`(눌러 보면).
- 1단계의 trigger 오브젝트는 `hidden` 이면 안 됩니다(시작을 못 해요).
- `actions`: 단계당 1~8개, 위에서부터 차례로 실행.

### 액션 카탈로그

| kind | 하는 일 | 형태 |
|---|---|---|
| `say` | 말풍선 대사(한 줄씩, 탭으로 넘김) | `{ "kind": "say", "lines": ["한 줄(80자)", ...], "object": "말하는 오브젝트(선택)" }` 최대 6줄 |
| `open` | 내 콘텐츠를 도름스쿨 리더로 열람 | `{ "kind": "open", "ref": { "type": "app"/"post"/"res"/"topic", "id": "uuid" } }` |
| `reveal` | 숨은 오브젝트 등장 | `{ "kind": "reveal", "object": "id" }` |
| `hide` | 오브젝트 숨김 | `{ "kind": "hide", "object": "id" }` |
| `guide` | 오브젝트 위 화살표 안내(다음 trigger 발동 시 사라짐) | `{ "kind": "guide", "object": "id", "text": "한 줄(40자, 선택)" }` |
| `choice` | 선택지 2~3개로 갈림길(반드시 그 단계의 마지막 액션) | `{ "kind": "choice", "prompt": "질문(80자)", "options": [ { "label": "선택지(24자)", "goToStep": 단계번호 } ] }` |
| `celebrate` | 반짝임과 함께 마무리 연출 | `{ "kind": "celebrate", "text": "완주 문구(60자, 선택)" }` |

- `open` 의 `id` 는 프롬프트에 담겨 온 **내 콘텐츠 목록의 uuid 만** 됩니다(지어내면 거절).
  숨김 처리됐거나 지워진 콘텐츠는 체험에서 조용히 건너뜁니다.
- `open` 은 전체 20개까지 쓸 수 있어요.

## 예시 — 갈림길이 있는 전시 투어

```json
{
  "version": 1,
  "objects": [
    { "id": "sign", "sprite": "alphabetchart", "x": 5, "y": 1, "label": "체험 시작" },
    { "id": "app_desk", "sprite": "tv", "x": 2, "y": 3, "label": "내 앱", "hidden": true },
    { "id": "res_shelf", "sprite": "guestnote", "x": 9, "y": 3, "label": "수업 자료", "hidden": true },
    { "id": "trophy", "sprite": "trophy", "x": 5, "y": 6, "hidden": true }
  ],
  "steps": [
    {
      "trigger": { "kind": "approach", "object": "sign" },
      "actions": [
        { "kind": "say", "lines": ["어서 오세요! 우리 교실 투어를 시작할게요.", "무엇부터 볼까요?"] },
        { "kind": "reveal", "object": "app_desk" },
        { "kind": "reveal", "object": "res_shelf" },
        { "kind": "choice", "prompt": "어느 쪽이 궁금하세요?", "options": [
          { "label": "직접 만든 앱", "goToStep": 2 },
          { "label": "수업 자료", "goToStep": 3 }
        ] }
      ]
    },
    {
      "trigger": { "kind": "interact", "object": "app_desk" },
      "actions": [
        { "kind": "say", "lines": ["수업에서 바로 쓰는 앱이에요. 눌러서 한번 살펴보세요."] },
        { "kind": "open", "ref": { "type": "app", "id": "11111111-1111-1111-1111-111111111111" } },
        { "kind": "guide", "object": "trophy", "text": "마지막 코스로 가 볼까요?" },
        { "kind": "reveal", "object": "trophy" }
      ]
    },
    {
      "trigger": { "kind": "interact", "object": "res_shelf" },
      "actions": [
        { "kind": "say", "lines": ["단원별로 정리해 둔 자료예요."] },
        { "kind": "open", "ref": { "type": "res", "id": "22222222-2222-2222-2222-222222222222" } },
        { "kind": "guide", "object": "trophy", "text": "마지막 코스로 가 볼까요?" },
        { "kind": "reveal", "object": "trophy" }
      ]
    },
    {
      "trigger": { "kind": "approach", "object": "trophy" },
      "actions": [
        { "kind": "say", "lines": ["끝까지 와 주셔서 고마워요!"] },
        { "kind": "celebrate", "text": "교실 투어 완주!" }
      ]
    }
  ]
}
```

주의: 위 예시처럼 choice 로 2단계 또는 3단계로 건너뛰면, 남은 흐름은 그 지점부터 순서대로
이어집니다(2단계를 마치면 3단계 trigger 가 살아나요). 어느 갈림길로 가든 마지막 단계에
닿도록 `guide` 와 `reveal` 로 길을 짚어 주면 좋아요.
