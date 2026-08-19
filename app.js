(function () {
  "use strict";

  var CASES = [
    { id: "V01", name: "김하루", biz: "day", program: "일상생활 자립", goal: "장보기 목록을 스스로 확인한다", area: "일상생활" },
    { id: "V02", name: "이준", biz: "day", program: "지역사회 참여", goal: "마을 도서관 이용 순서를 익힌다", area: "지역사회" },
    { id: "V03", name: "박서윤", biz: "after", program: "방과후 여가", goal: "또래와 보드게임 한 판을 끝까지 한다", area: "여가" },
    { id: "V04", name: "최민재", biz: "edu", program: "기초 문해", goal: "짧은 안내문을 소리 내어 읽는다", area: "학습" },
    { id: "V05", name: "정하은", biz: "edu", program: "직업기초", goal: "작업 순서를 카드대로 따른다", area: "자립·직업" },
    { id: "V06", name: "오도윤 보호자", biz: "family", program: "가족상담", goal: "주간 일정과 가정 지원을 맞춘다", area: "상담" }
  ];

  var BIZ_LABEL = {
    day: "성인 주간활동서비스",
    after: "청소년 방과후활동서비스",
    edu: "장애인 평생교육",
    family: "가족지원·상담"
  };

  var state = { doc: "official", biz: "day", caseId: "V01" };

  function $(id) { return document.getElementById(id); }
  function val(id) { return ($(id).value || "").trim(); }
  function orMiss(s) { return s ? s : "미입력"; }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function setPressed(root, attr, value) {
    root.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute(attr) === value ? "true" : "false");
    });
  }

  function currentCase() {
    for (var i = 0; i < CASES.length; i++) if (CASES[i].id === state.caseId) return CASES[i];
    return CASES[0];
  }

  function renderCases() {
    var box = $("cases");
    box.innerHTML = "";
    CASES.filter(function (c) { return c.biz === state.biz; }).forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-case", c.id);
      b.setAttribute("aria-pressed", c.id === state.caseId ? "true" : "false");
      b.innerHTML = "<strong>" + c.id + " " + c.name + "</strong><small>" + c.program + "</small>";
      b.addEventListener("click", function () {
        state.caseId = c.id;
        applyCase(c);
        renderCases();
      });
      box.appendChild(b);
    });
    var visible = CASES.filter(function (c) { return c.biz === state.biz; });
    if (visible.length && visible.every(function (c) { return c.id !== state.caseId; })) {
      state.caseId = visible[0].id;
      applyCase(visible[0]);
      renderCases();
    }
  }

  function applyCase(c) {
    $("program").value = c.program;
    $("goal").value = c.goal;
    $("area").value = c.area;
    if (!$("support").value) {
      $("support").value = "목표 달성을 위해 단계를 나누어 안내하고, 당사자가 선택하도록 기다렸다.";
    }
    if (!$("observe").value) {
      $("observe").value = "안내에 따라 다음 행동을 이어 갔다. 표정·속도의 변화는 기록하지 않은 항목은 비운다.";
    }
    if (!$("family").value) {
      $("family").value = "오늘 목표를 한 단계 연습했습니다. 집에서 같은 순서로 한 번만 이어 봐도 좋습니다.";
    }
    if (!$("next").value) {
      $("next").value = "다음 회기에 같은 목표를 한 단계 올려 연습한다.";
    }
  }

  function receiver() {
    var r = $("receiver").value;
    if (r === "직접 입력") return orMiss(val("receiverCustom"));
    return r;
  }

  function factBlock(c) {
    return [
      "대상: " + c.id + " " + c.name + " (가명·가상)",
      "사업: " + BIZ_LABEL[state.biz],
      "프로그램: " + orMiss(val("program")),
      "일시: " + orMiss(val("date")),
      "작성: " + orMiss(val("writer"))
    ];
  }

  function officialDraft(c) {
    var title = "(가상) " + orMiss(val("program")) + " 운영 결과 보고";
    var lines = [
      "한마음장애인평생교육원",
      "(주)사이 부설",
      "",
      "수신: " + receiver(),
      "제목: " + title,
      "작성일: " + orMiss(val("date")),
      "",
      "1. 목적",
      "본 문서는 위탁·공공 사회서비스 제공 사실을 알리기 위한 초안이다. 공식 문서번호와 직인은 없다.",
      "",
      "2. 운영 개요"
    ].concat(factBlock(c)).concat([
      "오늘 목표: " + orMiss(val("goal")),
      "",
      "3. 제공 내용",
      "활동 영역: " + orMiss(val("area")) + " / 참여: " + orMiss(val("level")),
      "지원: " + orMiss(val("support")),
      "",
      "4. 관찰된 사실",
      orMiss(val("observe")),
      "반응: " + orMiss(val("response")),
      val("note") ? "특이사항: " + val("note") : "특이사항: 없음",
      "",
      "5. 향후 계획 및 요청",
      "다음 연결: " + orMiss(val("next")),
      "계속 지원이 필요하므로 위탁 조건에 따른 운영을 유지하고자 한다.",
      "",
      "6. 가족·지역으로 잇는 한 줄",
      orMiss(val("family")),
      "",
      "작성자: " + orMiss(val("writer")),
      "※ 가상·익명 사례 기반 초안. 기록잇다 시험본. 공식 제출 전 담당자가 확인한다."
    ]);
    return lines.join("\n");
  }

  function activityDraft(c) {
    return [
      "주간활동·프로그램 제공기록 (초안)",
      "",
      factBlock(c).join("\n"),
      "목표: " + orMiss(val("goal")),
      "영역: " + orMiss(val("area")),
      "참여 정도: " + orMiss(val("level")),
      "",
      "제공한 지원",
      orMiss(val("support")),
      "",
      "관찰",
      orMiss(val("observe")),
      "반응: " + orMiss(val("response")),
      val("note") ? "특이사항: " + val("note") : "특이사항: 없음",
      "",
      "다음 회기: " + orMiss(val("next")),
      "가족에게: " + orMiss(val("family")),
      "",
      "※ 가상 데이터. 출석 통계·보관은 4차시 앱시트에서 다룬다."
    ].join("\n");
  }

  function counselDraft(c) {
    return [
      "상담·가족지원 일지 (초안)",
      "",
      factBlock(c).join("\n"),
      "상담 주제: " + orMiss(val("program")),
      "합의 목표: " + orMiss(val("goal")),
      "",
      "호소·확인된 사실",
      orMiss(val("observe")),
      "",
      "안내·지원",
      orMiss(val("support")),
      "반응: " + orMiss(val("response")),
      val("note") ? "추가: " + val("note") : "",
      "",
      "후속: " + orMiss(val("next")),
      "가족 전달: " + orMiss(val("family")),
      "",
      "※ 가상 데이터. 진단 단정·차별 표현 없음. 기록잇다 시험본."
    ].filter(function (x) { return x !== ""; }).join("\n");
  }

  function buildDraft() {
    var c = currentCase();
    if (state.doc === "activity") return activityDraft(c);
    if (state.doc === "counsel") return counselDraft(c);
    return officialDraft(c);
  }

  function setStatus(msg, err) {
    var el = $("status");
    el.textContent = msg || "";
    el.className = "status" + (err ? " err" : "");
  }

  function polishIfNeeded(text) {
    if (!$("llmOn").checked) return Promise.resolve(text);
    var key = val("llmKey");
    if (!key) {
      setStatus("키가 없어 템플릿 문장을 그대로 둡니다.");
      return Promise.resolve(text);
    }
    setStatus("문장을 다듬는 중…");
    return fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: "한국어 사회서비스 문서 윤문만 한다. 없는 사실을 만들지 마라. 극복·동정·진단 단정 금지. 입력 항목을 유지하라."
          },
          { role: "user", content: text }
        ]
      })
    })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (!x.ok) throw new Error("윤문 실패");
        var t = x.j.choices && x.j.choices[0] && x.j.choices[0].message && x.j.choices[0].message.content;
        return t || text;
      })
      .catch(function () {
        setStatus("네트워크·키 문제로 템플릿을 그대로 둡니다.", true);
        return text;
      });
  }

  function fileStub() {
    var c = currentCase();
    var kind = state.doc === "official" ? "시행문" : state.doc === "activity" ? "활동일지" : "상담일지";
    return "기록잇다_" + kind + "_" + c.id + "_" + (val("date") || todayISO()) + ".hwpx";
  }

  function bindSeg(id, attr, onChange) {
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var v = b.getAttribute(attr);
      onChange(v);
      setPressed($(id), attr, v);
    });
  }

  function init() {
    $("date").value = todayISO();
    bindSeg("docType", "data-doc", function (v) { state.doc = v; });
    bindSeg("bizType", "data-biz", function (v) {
      state.biz = v;
      renderCases();
    });
    applyCase(currentCase());
    renderCases();

    $("btnDraft").addEventListener("click", function () {
      polishIfNeeded(buildDraft()).then(function (t) {
        $("preview").value = t;
        if (!$("status").textContent) setStatus("초안을 만들었습니다. 고친 뒤 한글 파일로 받으세요.");
      });
    });

    $("btnCopy").addEventListener("click", function () {
      var t = $("preview").value;
      if (!t) { setStatus("먼저 초안을 만드세요.", true); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(function () { setStatus("복사했습니다. 한글에 붙여넣을 수 있습니다."); })
          .catch(function () { $("preview").select(); document.execCommand("copy"); setStatus("복사했습니다."); });
      } else {
        $("preview").select();
        document.execCommand("copy");
        setStatus("복사했습니다.");
      }
    });

    $("btnHwpx").addEventListener("click", function () {
      var t = $("preview").value || buildDraft();
      $("preview").value = t;
      if (!window.HanmaeumHwpx) { setStatus("한글 모듈을 불러오지 못했습니다.", true); return; }
      var lines = t.split(/\r?\n/);
      var n = window.HanmaeumHwpx.downloadHwpx(fileStub(), lines);
      setStatus("한글 파일(.hwpx)을 받았습니다. " + n + "바이트. 한글 2014 이상에서 여세요.");
    });

    $("btnClear").addEventListener("click", function () {
      ["support", "observe", "response", "note", "family", "next", "preview", "receiverCustom", "llmKey"].forEach(function (id) {
        $(id).value = "";
      });
      $("llmOn").checked = false;
      applyCase(currentCase());
      setStatus("지웠습니다. 이 앱은 기록을 저장하지 않습니다.");
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
