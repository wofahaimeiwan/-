const productList = document.querySelector("#sortable-products");
const sortInputs = Array.from(document.querySelectorAll(".sort-options input"));
const productCards = Array.from(document.querySelectorAll(".product-card"));
const guideItems = Array.from(document.querySelectorAll(".guide-item[data-sort-preset]"));
const activeSort = document.querySelector("#active-sort");
const modal = document.querySelector("#metric-modal");
const modalTitle = document.querySelector("#metric-modal-title");
const modalContent = document.querySelector("#metric-modal-content");
const closeModalButtons = Array.from(document.querySelectorAll("[data-close-modal]"));

const sortLabels = {
  battery: "续航",
  cpu: "CPU 多核",
  gpu: "GPU / AI 算力",
  portable: "便携性",
  quality: "质感",
};

const metricGuides = {
  cpu: {
    title: "CPU 多核怎么看",
    items: [
      ["Core Ultra 9 290HX Plus", "当前列表里的顶级生产力 CPU，适合编译、渲染、批量导出和重度多任务，性能释放通常要依赖较厚机身和强散热。"],
      ["Core Ultra 9 275HX", "高端 HX 处理器，生产力很强，和 290HX Plus 相比略低一档，但仍明显强于轻薄本处理器。"],
      ["Core Ultra 7 251HX", "偏性能本的中高端 CPU，适合开发、剪辑和多任务，强于常规轻薄本平台。"],
      ["Core Ultra 7 356H", "更偏全能/轻薄平台，日常生产力和创作够用，持续重负载不如 HX 系列。"],
      ["Ryzen AI 9 HX 370", "能效和 AI NPU 表现好，适合轻薄高端本；CPU 多核很强，但不以极限功耗为目标。"],
      ["Apple M5 / M5 Pro", "优势是能效、安静和续航。M5 Pro 更适合专业生产力，M5 更适合移动办公和轻创作。"],
    ],
  },
  gpu: {
    title: "GPU / AI 算力怎么看",
    items: [
      ["RTX 5070 Ti Laptop GPU 12GB", "列表中本地 AI、3D、游戏和剪辑加速最强的一档。12GB 显存更适合较大的模型、复杂场景和更高分辨率素材。"],
      ["RTX 5070 Laptop GPU 12GB", "AI 和创作能力很强，显存容量接近 5070 Ti，性能略低但更均衡。"],
      ["RTX 5060 Laptop GPU 8GB", "适合入门到中度 AI 推理、剪辑加速和主流游戏；8GB 显存在大模型和复杂工程里更容易成为限制。"],
      ["Apple M5 / M5 Pro GPU", "适合 macOS 生态内的创作加速和轻中度图形任务，但如果主要跑 CUDA、本地 AI 模型，RTX 独显更直接。"],
    ],
  },
  portable: {
    title: "便携性怎么看",
    items: [
      ["1.23 kg", "MacBook Air 13 属于非常便携，适合每天带出门。"],
      ["1.57 kg", "幻14 Air 这类 14 英寸独显轻薄本很难得，性能和便携兼顾。"],
      ["1.60 kg - 1.98 kg", "MacBook Pro 14、Y9000X、ThinkBook 16+、Y7000X 属于还能经常携带的范围。"],
      ["2.5 kg 以上", "Y9000P、耀世 16 Ultra 这类更偏桌面替代，性能强，但通勤负担明显。"],
    ],
  },
  battery: {
    title: "续航怎么看",
    items: [
      ["MacBook Air / MacBook Pro", "能效和待机体验通常最好，适合长时间离电办公。"],
      ["幻14 Air / ThinkBook 16+ / Y9000X", "属于独显本里相对均衡的选择，轻办公续航会好于厚重游戏本。"],
      ["Y9000P / 耀世 16 Ultra", "性能释放强，但独显和高功耗 CPU 会明显影响续航，更适合插电使用。"],
      ["购买建议", "如果经常带去图书馆、会议、咖啡店，续航和重量比峰值性能更重要。"],
    ],
  },
  quality: {
    title: "质感定位怎么看",
    items: [
      ["轻薄本", "通常更重视外壳、触控板、屏幕观感、扬声器和日常手感，例如 MacBook Air、幻14 Air。"],
      ["全能本", "在质感、接口、性能和便携之间平衡，例如 MacBook Pro、ThinkBook 16+、Y9000X。"],
      ["游戏本", "优先散热和性能释放，机身通常更厚重，例如 Y9000P、耀世 16 Ultra。"],
      ["注意", "质感不是性能指标，但会影响每天使用时的舒适度。"],
    ],
  },
  "cpu,gpu": {
    title: "怎么按用途选择",
    items: [
      ["开发 / 编译 / 多任务", "优先看 CPU 多核和内存容量，HX 系列、M5 Pro 会更稳。"],
      ["AI / 3D / 剪辑", "优先看 RTX 显卡和显存，12GB 显存比 8GB 更有余量。"],
      ["每天携带", "优先看重量、续航和质感，MacBook Air、幻14 Air、MacBook Pro 14 更舒服。"],
      ["只看性价比", "先确认自己是不是需要独显；不跑 AI/3D/游戏时，轻薄本体验可能更好。"],
    ],
  },
};

function scoreCard(card, selectedKeys) {
  return selectedKeys.reduce((total, key) => {
    return total + Number(card.dataset[`score${key[0].toUpperCase()}${key.slice(1)}`] || 0);
  }, 0);
}

function sortProducts() {
  const selectedKeys = sortInputs.filter((input) => input.checked).map((input) => input.value);
  const hasSelection = selectedKeys.length > 0;

  const sortedCards = [...productCards].sort((a, b) => {
    const scoreA = hasSelection ? scoreCard(a, selectedKeys) : 0;
    const scoreB = hasSelection ? scoreCard(b, selectedKeys) : 0;

    if (scoreA !== scoreB) {
      return scoreB - scoreA;
    }

    return Number(a.dataset.sortIndex) - Number(b.dataset.sortIndex);
  });

  sortedCards.forEach((card) => {
    card.classList.toggle("is-ranked", hasSelection);
    productList.appendChild(card);
  });

  if (activeSort) {
    activeSort.textContent = hasSelection
      ? `当前排序：${selectedKeys.map((key) => sortLabels[key]).join(" + ")}`
      : "当前排序：默认顺序";
  }
}

function openMetricModal(key, activeItem) {
  const guide = metricGuides[key] || metricGuides.cpu;

  guideItems.forEach((item) => {
    item.classList.toggle("is-active", item === activeItem);
  });

  modalTitle.textContent = guide.title;
  modalContent.innerHTML = guide.items
    .map(([title, body]) => `<article><h3>${title}</h3><p>${body}</p></article>`)
    .join("");

  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closeMetricModal() {
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

sortInputs.forEach((input) => {
  input.addEventListener("change", () => {
    guideItems.forEach((item) => item.classList.remove("is-active"));
    sortProducts();
  });
});

guideItems.forEach((item) => {
  item.addEventListener("click", () => openMetricModal(item.dataset.sortPreset, item));
  item.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openMetricModal(item.dataset.sortPreset, item);
    }
  });
});

closeModalButtons.forEach((button) => {
  button.addEventListener("click", closeMetricModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMetricModal();
  }
});
