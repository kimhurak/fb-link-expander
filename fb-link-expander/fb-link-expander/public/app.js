const $ = (id) => document.getElementById(id);

function showError(text) {
  const el = $("msg");
  el.style.display = "block";
  el.textContent = text;
}

function clearError() {
  const el = $("msg");
  el.style.display = "none";
  el.textContent = "";
}

async function expand() {
  clearError();
  const input = $("url").value.trim();
  if (!input) return showError("링크를 넣어줘.");

  $("go").disabled = true;
  try {
    const res = await fetch(`/api/expand?url=${encodeURIComponent(input)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "변환 실패");

    $("finalUrl").textContent = data.finalUrl;
    $("result").style.display = "block";

    // attach actions
    $("copy").onclick = async () => {
      await navigator.clipboard.writeText(data.finalUrl);
      alert("복사 완료!");
    };

    $("open").onclick = () => {
      window.open(data.finalUrl, "_blank");
    };

    // 카톡용 링크: 너 사이트 /u로 감싸서 리다이렉트 시키는 옵션
    $("kakaoTip").onclick = async () => {
      const kakaoUrl = `${location.origin}/u?url=${encodeURIComponent(input)}`;
      await navigator.clipboard.writeText(kakaoUrl);
      alert("카톡용 링크 복사 완료! (붙여넣으면 최종 링크로 리다이렉트)");
    };
  } catch (e) {
    showError(e.message || "알 수 없는 오류");
  } finally {
    $("go").disabled = false;
  }
}

$("go").addEventListener("click", expand);
$("url").addEventListener("keydown", (e) => {
  if (e.key === "Enter") expand();
});
