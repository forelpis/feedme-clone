# 클립보드 쓰기 실패 처리

- 증상: 클립보드 권한이 거부되면 `components/converter/export-toolbar.tsx`의 `copy()`/`openIn()`에서 unhandled rejection이 난다.
- 근거: 코드 리뷰(low) 지적, 재현은 하지 않음.
- 추정 원인: `navigator.clipboard.writeText`의 거부를 잡지 않는다.
- 시도: 없음.
- 다음 단계: try/catch로 감싸 `toast.error`를 보인다.
