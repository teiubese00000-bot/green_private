import { getCsrfToken } from "./csrf";

// 사진 파일 1개를 서버에 올리고, 사진 주소를 돌려준다
export async function uploadImage(file) {
  const csrfToken = await getCsrfToken(); // 암구호 받기

  const formData = new FormData(); // 파일 담는 상자
  formData.append("file", file);   // 이름표 "file" = Spring @RequestParam("file")

  const response = await fetch("/api/admin/uploads", {
    method: "POST",
    headers: { "X-CSRF-TOKEN": csrfToken }, // Content-Type은 안 씀!
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message ?? "이미지 업로드에 실패했습니다.");
  }
  return data.url; // 예: "/uploads/3f2a...png"
}