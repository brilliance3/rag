# RAG Flow Studio MVP

RAG의 **정보입력 → 청킹 → 임베딩 → 지식 검색** 네 단계를 화면에서 그대로 따라가며 확인하는 교육·검증용 웹앱입니다.

## 구성

- `frontend/` — React + Vite + Tailwind
- `backend/` — Node.js + Express + OpenAI + Chroma

## 사전 준비

1. **OpenAI API 키**  
   `backend/.env`에서 `OPENAI_API_KEY=` 뒤에 키를 넣습니다.  
   키를 넣은 뒤 그 내용은 **Git에 커밋하지 마세요.** (공유 저장소라면 각자 로컬에서만 설정)

2. **Chroma 서버** (선택)  
   Docker로 띄우면 자동으로 Chroma를 씁니다. 없으면 **인메모리 벡터 저장소**로 동작해 로컬에서도 바로 시연할 수 있습니다.

   ```bash
   docker run -p 8000:8000 chromadb/chroma
   ```

   강제로 메모리만 쓰려면 `VECTOR_STORE=memory`, Chroma만 쓰려면 `VECTOR_STORE=chroma` (연결 실패 시 오류)입니다.

## 실행

터미널 두 개에서:

```bash
cd backend && npm install && cp -n .env.example .env
# .env 편집 후
npm run dev
```

```bash
cd frontend && npm install && npm run dev
```

브라우저에서 Vite 주소(보통 `http://localhost:5173`)를 엽니다. API는 Vite 프록시를 통해 `http://localhost:3001`로 전달됩니다.

## 사용 흐름

1. 문서 제목·유형·본문 입력(또는 `.txt` / `.md` 업로드) 후 등록  
2. 청크 크기·오버랩·구분 방식을 조정하고 청킹 실행  
3. 임베딩 모델을 고른 뒤 Chroma에 저장  
4. 질문을 입력해 유사 청크와 점수를 확인하고, 필요 시 근거 기반 답변 생성

## API 요약

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | `/api/documents` | 문서 등록 |
| POST | `/api/chunks` | 청킹 |
| POST | `/api/embeddings` | 임베딩 + Chroma 저장 |
| POST | `/api/search` | 질의 임베딩 + 유사 검색 |
| POST | `/api/answer` | 검색 근거 기반 답변 |
| GET | `/api/health` | Chroma 연결 확인 |

## 참고

- 임베딩 시 컬렉션을 초기화해 단일 데모 파이프라인을 단순화합니다.
- 질의 임베딩은 저장 시 사용한 것과 **동일한 임베딩 모델**을 쓰는 것이 안전합니다(차원 일치).
