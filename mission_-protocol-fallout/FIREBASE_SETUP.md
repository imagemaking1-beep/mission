# 🔥 Firebase 설정 가이드 - 미션임파서블 웹앱

## 1단계: Firebase 프로젝트 생성

### A. Firebase 콘솔 접속
1. https://console.firebase.google.com/ 접속
2. Google 계정으로 로그인
3. "프로젝트 추가" 클릭

### B. 프로젝트 정보 입력
1. **프로젝트 이름**: `mission-impossible-webapp` (또는 원하는 이름)
2. **Google 애널리틱스**: 끄기 (필요 없음) ✅
3. **프로젝트 만들기** 클릭

---

## 2단계: Realtime Database 활성화

### A. Database 생성
1. 왼쪽 메뉴에서 **"Realtime Database"** 클릭
2. **"데이터베이스 만들기"** 클릭
3. **위치 선택**: `asia-southeast1` (싱가포르 - 한국과 가까움)
4. **보안 규칙**: "테스트 모드에서 시작" 선택 ⚠️

### B. 데이터베이스 URL 복사
- 생성 후 나오는 URL을 복사하세요
- 예: `https://mission-impossible-xxxxx.firebaseio.com`
- 이 URL은 나중에 사용합니다! 📝

---

## 3단계: 웹 앱 추가

### A. 앱 등록
1. 프로젝트 개요 페이지로 이동
2. **웹 아이콘 (</>)** 클릭
3. **앱 닉네임**: `Mission Webapp`
4. **Firebase Hosting 설정**: 체크 안 함
5. **앱 등록** 클릭

### B. 설정 코드 복사
다음과 같은 코드가 나타납니다. **전체를 복사**하세요:

```javascript
const firebaseConfig = {
  apiKey: "AIza...xxxxxxxxxx",
  authDomain: "mission-impossible-xxxxx.firebaseapp.com",
  databaseURL: "https://mission-impossible-xxxxx.firebaseio.com",
  projectId: "mission-impossible-xxxxx",
  storageBucket: "mission-impossible-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:xxxxxx"
};
```

**⚠️ 중요: 이 정보를 어딘가에 저장해두세요!**

---

## 4단계: 보안 규칙 설정 (중요!)

### A. 규칙 탭으로 이동
1. Realtime Database 페이지에서
2. **"규칙"** 탭 클릭

### B. 규칙 수정
기본 규칙을 다음으로 **교체**하세요:

```json
{
  "rules": {
    "rooms": {
      ".read": true,
      ".write": true
    },
    "teams": {
      ".read": true,
      ".write": true
    }
  }
}
```

3. **게시** 버튼 클릭

**⚠️ 주의**: 이 규칙은 테스트용입니다. 실제 서비스에서는 인증을 추가해야 합니다!

---

## 5단계: Firebase 설정을 코드에 추가

### A. `.env.local` 파일 수정

프로젝트 폴더의 `.env.local` 파일을 열고 다음 정보를 **추가**하세요:

```bash
# Gemini API Key
GEMINI_API_KEY=AIzaSyDJYTZJD2P1b1tvSGydURK5vdTdawWBX-M

# Firebase Configuration
VITE_FIREBASE_API_KEY=여기에_복사한_apiKey_붙여넣기
VITE_FIREBASE_AUTH_DOMAIN=여기에_복사한_authDomain_붙여넣기
VITE_FIREBASE_DATABASE_URL=여기에_복사한_databaseURL_붙여넣기
VITE_FIREBASE_PROJECT_ID=여기에_복사한_projectId_붙여넣기
VITE_FIREBASE_STORAGE_BUCKET=여기에_복사한_storageBucket_붙여넣기
VITE_FIREBASE_MESSAGING_SENDER_ID=여기에_복사한_messagingSenderId_붙여넣기
VITE_FIREBASE_APP_ID=여기에_복사한_appId_붙여넣기
```

**예시:**
```bash
VITE_FIREBASE_API_KEY=AIzaSyABCDEFGHIJKLMNOPQRSTUVWXYZ
VITE_FIREBASE_AUTH_DOMAIN=mission-webapp.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://mission-webapp-xxxxx.firebaseio.com
VITE_FIREBASE_PROJECT_ID=mission-webapp
VITE_FIREBASE_STORAGE_BUCKET=mission-webapp.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
```

---

## 6단계: 코드 변경 적용

터미널에서 다음 명령어를 실행하세요:

```bash
cd /home/user/mission/mission_-protocol-fallout
npm install firebase
npm run dev
```

서버가 재시작되면 Firebase 연결이 완료됩니다! 🎉

---

## ✅ 설정 완료 체크리스트

- [ ] Firebase 프로젝트 생성 완료
- [ ] Realtime Database 생성 완료
- [ ] 데이터베이스 URL 복사 완료
- [ ] 웹 앱 등록 완료
- [ ] firebaseConfig 코드 복사 완료
- [ ] 보안 규칙 설정 완료
- [ ] .env.local 파일에 설정 추가 완료
- [ ] npm install firebase 실행 완료

---

## 🎮 테스트 방법

설정이 완료되면:

1. **관리자 기기**: 방 개설
2. **학습자 기기**: 같은 URL 접속
3. **확인**: 학습자가 관리자가 만든 방을 볼 수 있어야 합니다! ✨

---

## ❓ 문제 해결

### "권한 거부" 오류가 나와요
- 보안 규칙이 제대로 설정되었는지 확인하세요
- Firebase 콘솔 → Realtime Database → 규칙 탭 확인

### 데이터가 안 보여요
- `.env.local` 파일의 설정이 정확한지 확인
- 서버를 재시작했는지 확인 (`npm run dev`)
- 브라우저 콘솔(F12)에서 오류 메시지 확인

### Firebase 콘솔에서 데이터 확인
- Realtime Database → 데이터 탭
- `rooms`와 `teams` 노드가 생성되는지 확인

---

**준비되셨나요? Firebase 프로젝트를 만들고 설정 정보를 알려주세요!** 🚀
