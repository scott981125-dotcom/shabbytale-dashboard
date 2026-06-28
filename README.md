# 샤비테일 운영 대시보드

Google Sheets(아몬즈 주문내역 / 정산내역 / 단가표)를 실시간으로 불러와 매출·목표·상품·고객 현황을 보여주는 운영 대시보드입니다.

## 1. Google Cloud Service Account 생성

1. [Google Cloud Console](https://console.cloud.google.com/)에서 프로젝트를 생성하거나 기존 프로젝트를 선택합니다.
2. 좌측 메뉴에서 **API 및 서비스 > 라이브러리**로 이동해 **Google Sheets API**를 검색해 활성화합니다.
3. **API 및 서비스 > 사용자 인증 정보**로 이동해 **사용자 인증 정보 만들기 > 서비스 계정**을 선택합니다.
4. 서비스 계정 이름을 입력하고(예: `shabbytale-dashboard`) 만듭니다. 역할 지정은 필요 없습니다(스프레드시트 권한은 시트 자체에서 부여).
5. 생성된 서비스 계정을 클릭한 뒤 **키** 탭으로 이동해 **키 추가 > 새 키 만들기 > JSON**을 선택합니다. JSON 키 파일이 다운로드됩니다.
6. 다운로드한 JSON 파일을 열어보면 `client_email` 필드가 있습니다 (예: `shabbytale-dashboard@xxxx.iam.gserviceaccount.com`). 이 이메일을 아래 2단계에서 사용합니다.

## 2. 스프레드시트에 서비스 계정 초대

1. 대상 Google Spreadsheet를 엽니다.
2. 우측 상단 **공유** 버튼을 클릭합니다.
3. 1단계에서 확인한 서비스 계정 이메일(`...@...iam.gserviceaccount.com`)을 추가하고 권한을 **편집자**로 설정합니다. (읽기만 하지만 Sheets API 인증 흐름상 편집자 권한 부여를 권장합니다. 뷰어 권한으로도 읽기는 동작합니다.)
4. 스프레드시트 URL에서 ID를 확인합니다:
   `https://docs.google.com/spreadsheets/d/`**`이 부분이 SPREADSHEET_ID`**`/edit`

## 3. 환경변수 설정

프로젝트 루트에 `.env.local` 파일을 생성합니다 (`.env.local.example` 참고):

```bash
cp .env.local.example .env.local
```

`.env.local`을 열어 다음 두 값을 채웁니다:

- `GOOGLE_SERVICE_ACCOUNT_KEY`: 1단계에서 다운로드한 JSON 키 파일의 **전체 내용을 한 줄 문자열**로 붙여넣습니다.
- `GOOGLE_SPREADSHEET_ID`: 2단계에서 확인한 스프레드시트 ID.

시트 탭 이름이 다음과 일치해야 합니다 (다르면 `src/lib/sheets.ts`의 RANGE 상수를 수정하세요):
- `아몬즈 주문내역`
- `아몬즈 정산내역`
- `단가표`

## 4. 로컬 실행

```bash
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000)에서 확인합니다. 환경변수가 없거나 잘못되면 상단에 에러 배너와 재시도 버튼이 표시됩니다.

## 5. Vercel 배포

1. GitHub 등에 리포지토리를 푸시합니다.
2. [Vercel](https://vercel.com/new)에서 리포지토리를 Import 합니다.
3. **Settings > Environment Variables**에서 다음 두 변수를 등록합니다 (Production / Preview / Development 모두 체크):
   - `GOOGLE_SERVICE_ACCOUNT_KEY` — JSON 키 전체를 한 줄 문자열로 입력
   - `GOOGLE_SPREADSHEET_ID` — 스프레드시트 ID
4. Deploy를 실행합니다. 이후 시트 데이터가 바뀌면 대시보드에서 새로고침 버튼으로 즉시 반영됩니다 (`/api/sheets`는 캐시되지 않습니다).

## 기술 스택

- Next.js (App Router) + TypeScript
- Recharts (차트)
- Tailwind CSS (스타일)
- Google Sheets API v4 + Service Account 인증
