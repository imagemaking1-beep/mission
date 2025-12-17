# 🚀 미션임파서블 웹앱 배포 가이드

빌드가 완료되었습니다! 아래 세 가지 방법 중 하나를 선택해서 즉시 배포할 수 있습니다.

## 방법 1: Vercel (가장 빠름 - 1분)

```bash
# Vercel CLI 로그인 (브라우저에서 인증)
npx vercel login

# dist 폴더 배포
cd dist
npx vercel --prod
```

배포 완료 후 `https://[your-project].vercel.app` 형식의 URL이 생성됩니다.

---

## 방법 2: Netlify Drop

1. https://app.netlify.com/drop 접속
2. `dist` 폴더를 드래그 앤 드롭
3. 즉시 공개 URL 생성 (무료, 로그인 불필요)

---

## 방법 3: GitHub Pages

```bash
# gh-pages 설치
npm install -g gh-pages

# 배포
npx gh-pages -d dist
```

배포 완료 후 `https://[username].github.io/[repo-name]` 에서 확인 가능

---

## 방법 4: Surge (가장 간단)

```bash
# dist 폴더 배포
cd dist
npx surge

# 또는 커스텀 도메인으로
npx surge --domain mission-impossible.surge.sh
```

---

## 빠른 로컬 테스트

만약 같은 네트워크에 있는 다른 기기에서 테스트하려면:

```bash
# 이미 실행 중
http://21.0.0.136:3000/
```

또는 정적 서버:
```bash
# 5000번 포트에서 실행 중
http://localhost:5000/
```

---

## 환경 변수 주의사항

배포 시 Gemini API 키가 클라이언트에 노출됩니다. 프로덕션 환경에서는:
1. API 키를 백엔드 서버에서 관리
2. 또는 Firebase Functions, Vercel Serverless 등 사용
3. API 키에 도메인 제한 설정

---

## 추천 방법

**가장 빠른 방법**: Netlify Drop (https://app.netlify.com/drop)
- 로그인 불필요
- 드래그 앤 드롭만으로 완료
- 무료 HTTPS 제공
- 즉시 공개 URL 생성
