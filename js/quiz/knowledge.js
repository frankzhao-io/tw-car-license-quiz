// 台灣汽車駕照筆試刷題系統 - 考前知識庫（圖片圖鑑、罰則速查表、注意事項）

const PENALTY_SUMMARY_ROWS = [
    {
        topic: '酒駕／拒測',
        item: '汽車酒駕初犯（超標）',
        penalty: '罰鍰 36,000～150,000 元、當場移置保管車輛、吊扣駕照 1～2 年、吊扣牌照 2 年',
        refs: '#20, #25, #70, #74'
    },
    {
        topic: '酒駕／拒測',
        item: '酒駕附載未滿 12 歲兒童',
        penalty: '罰鍰 36,000～150,000 元、吊扣駕照 2～4 年',
        refs: '#28'
    },
    {
        topic: '酒駕／拒測',
        item: '10 年內酒駕第 2 次',
        penalty: '汽車處最高額 150,000 元罰鍰、當場移置保管、吊銷駕照、道安講習',
        refs: '#47, #75'
    },
    {
        topic: '酒駕／拒測',
        item: '10 年內酒駕第 3 次以上',
        penalty: '按前次罰鍰加罰 90,000 元、吊銷駕照、公布姓名',
        refs: '#21'
    },
    {
        topic: '酒駕／拒測',
        item: '拒絕酒精濃度測試（拒測）',
        penalty: '罰鍰 180,000 元、當場移置保管、吊銷駕照、道安講習',
        refs: '#17, #22, #77'
    },
    {
        topic: '酒駕／拒測',
        item: '酒駕肇事致人重傷或死亡',
        penalty: '吊銷駕照，終身不得再考領；應負刑責者加重其刑至 1/2',
        refs: '#27, #44, #72, #79'
    },
    {
        topic: '酒駕／拒測',
        item: '酒駕重考後強制加裝酒精鎖',
        penalty: '強制使用 1 年，啟動前吐氣酒精濃度檢測須為 0',
        refs: '#15, #16, #36'
    },
    {
        topic: '毒駕',
        item: '毒駕或拒絕毒品測試／明知未禁止',
        penalty: '拒測罰鍰 270,000 元、吊銷駕照、沒入該車輛',
        refs: '#34, #39, #82'
    },
    {
        topic: '超速／競駛',
        item: '超過最高時速 40 公里以上',
        penalty: '罰鍰 6,000～36,000 元',
        refs: '#71'
    },
    {
        topic: '超速／競駛',
        item: '兩輛以上道路競駛或競技',
        penalty: '罰鍰 30,000～90,000 元、當場禁止駕駛、吊銷駕照、吊扣牌照 6 個月',
        refs: '#76'
    },
    {
        topic: '逼車／危險駕駛',
        item: '高快速公路閃燈鳴喇叭迫使讓道',
        penalty: '罰鍰 3,000～6,000 元；蛇行等危險駕車肇事者吊銷駕照',
        refs: '#11, #38'
    },
    {
        topic: '分心／疲勞駕駛',
        item: '行駛中手持使用手機或電腦',
        penalty: '罰鍰 3,000 元',
        refs: '#73'
    },
    {
        topic: '分心／疲勞駕駛',
        item: '行駛中手持吸菸影響他人安全',
        penalty: '罰鍰 1,200 元',
        refs: '#40'
    },
    {
        topic: '分心／疲勞駕駛',
        item: '連續駕車超過 8 小時（歸責車主）',
        penalty: '吊扣汽車牌照 3 個月',
        refs: '#48'
    },
    {
        topic: '記點／新制',
        item: '1 年內違規記點每達 12 點',
        penalty: '吊扣駕照並施以道安講習（借照給他人駕車亦吊扣駕照）',
        refs: '#51, #52'
    },
    {
        topic: '記點／新制',
        item: '115 年新制：1 年內闖紅燈達 3 次',
        penalty: '須參加矯正防制班講習（營業大型車門檻更低，2 次即須參加）',
        refs: '#451, #452'
    }
];

const PRECAUTION_ROWS = [
    {
        topic: '黃線 vs 紅線',
        rule: '黃實線（禁止停車）可以「臨時停車」；紅實線（禁止臨時停車）不可暫停。',
        trap: '「禁止停車路段不可臨時停車」是錯誤敘述；禁止臨時停車處就算不妨礙通行也不能停。',
        refs: '#46, #49, #647'
    },
    {
        topic: '交通指揮優先順序',
        rule: '路口遇交通指揮人員之指揮與號誌燈號不一致時，依從交通指揮人員指揮行駛。',
        trap: '指揮人員手勢優先於紅綠燈號誌。',
        refs: '#14'
    },
    {
        topic: '坡道會車與煞車',
        rule: '峻狹坡路交會時「下坡車讓上坡車先行」；下長坡應善用低速檔引擎煞車。',
        trap: '避免長時間踩腳煞車導致過熱失靈。',
        refs: '#45, #797'
    },
    {
        topic: '彎道／狹路倒車',
        rule: '設有彎道、狹路、坡路、單行道標誌路段，因讓車、停車或起駛有必要者「可以倒車」。',
        trap: '並非一律禁止，確有必要時可以倒車。',
        refs: '#50'
    },
    {
        topic: '行人與視障者停讓',
        rule: '遇攜帶白手杖或導盲犬之行人，不論有無號誌均須暫停讓其優先通過；右轉專用車道轉彎時應減速並暫停讓行人先行。',
        trap: '就算綠燈遇到行人擅自穿越，駕駛人仍須停讓。',
        refs: '#447, #448, #455'
    },
    {
        topic: '大型車死角與內輪差',
        rule: '切勿停在大型車右前方或轉彎內側，避免落入內輪差遭捲入輾壓。',
        trap: '「只要看見大型車駕駛人即可確保被看見」是錯誤觀念！',
        refs: '#644, #650'
    },
    {
        topic: '兩段式開門與 ADAS',
        rule: '下車先開門少許確認前後無來車及行人再開門；ACC／LKA 僅屬輔助系統，仍須雙手握方向盤主動監控。',
        trap: '開啟輔助駕駛絕不可放開雙手或分心。',
        refs: '#12, #450'
    },
    {
        topic: '易混淆標誌提醒',
        rule: '綠底白字數字牌（如「147」）為「里程牌」，非「里程碑」或縣道路線編號。',
        trap: '注意題目選項常把「里程碑」與「里程牌」放在一起當陷阱。',
        refs: '#690'
    }
];

let currentKnowledgeTab = 'images';

function openKnowledgePanel() {
    document.getElementById('setupPanel').style.display = 'none';
    document.getElementById('controlsPanel').style.display = 'none';
    document.getElementById('quizWrapper').style.display = 'none';
    document.getElementById('scoreContainer').style.display = 'none';
    document.getElementById('wrongReviewPanel').style.display = 'none';
    document.getElementById('knowledgePanel').style.display = 'block';

    switchKnowledgeTab(currentKnowledgeTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeKnowledgePanel() {
    document.getElementById('knowledgePanel').style.display = 'none';
    document.getElementById('setupPanel').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function switchKnowledgeTab(tab) {
    currentKnowledgeTab = tab;

    document.querySelectorAll('.kb-tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    document.getElementById('kbImagesSection').style.display = tab === 'images' ? 'block' : 'none';
    document.getElementById('kbPenaltiesSection').style.display = tab === 'penalties' ? 'block' : 'none';
    document.getElementById('kbPrecautionsSection').style.display = tab === 'precautions' ? 'block' : 'none';

    if (tab === 'images') {
        renderKnowledgeImages();
    } else if (tab === 'penalties') {
        renderKnowledgePenalties();
    } else if (tab === 'precautions') {
        renderKnowledgePrecautions();
    }
}

function renderKnowledgeImages() {
    const searchEl = document.getElementById('kbImageSearch');
    const catEl = document.getElementById('kbImageCategory');
    const countEl = document.getElementById('kbImageCount');
    const gridEl = document.getElementById('kbImageGrid');
    if (!gridEl || typeof questionsData === 'undefined') return;

    const query = (searchEl ? searchEl.value : '').trim().toLowerCase();
    const catFilter = catEl ? catEl.value : 'all';

    const imageQuestions = questionsData.filter(q => {
        const hasQImg = Array.isArray(q.images) && q.images.length > 0;
        const hasOImg = Array.isArray(q.options) && q.options.some(o => Boolean(o.image));
        if (!hasQImg && !hasOImg) return false;
        if (catFilter !== 'all' && !(q.category || '').includes(catFilter)) return false;
        if (!query) return true;

        const answersText = (q.options || []).filter(o => o.correct).map(o => o.text || '').join(' ');
        const haystack = `${q.id} ${q.category || ''} ${q.stem || ''} ${answersText}`.toLowerCase();
        return haystack.includes(query);
    });

    if (countEl) {
        countEl.textContent = `顯示 ${imageQuestions.length} 題圖片題`;
    }

    if (imageQuestions.length === 0) {
        gridEl.innerHTML = '<div class="wrong-review-empty">找不到符合關鍵字的圖片題，請嘗試其他關鍵字。</div>';
        return;
    }

    gridEl.innerHTML = imageQuestions.map(q => {
        const qImgs = (q.images || []).map((src, idx) => `
            <img src="${src}" alt="題號 ${q.id} 圖 ${idx + 1}" class="kb-card-img" loading="lazy">
        `).join('');

        const correctOptions = (q.options || []).filter(o => o.correct);
        const answerHtml = correctOptions.map(o => {
            const optImg = o.image ? `<img src="${o.image}" alt="正解圖示" class="kb-opt-img" loading="lazy">` : '';
            const optTxt = o.text ? `<span>${o.text}</span>` : '';
            return `<div class="kb-answer-item">${optImg}${optTxt}</div>`;
        }).join('');

        return `
            <div class="kb-image-card">
                <div class="kb-image-card-top">
                    <span class="badge-kb-id">#${q.id}</span>
                    <span class="badge-kb-cat">${q.category || ''}</span>
                </div>
                ${qImgs ? `<div class="kb-card-img-wrap">${qImgs}</div>` : ''}
                ${q.stem ? `<div class="kb-card-stem">${q.stem}</div>` : ''}
                <div class="kb-card-meaning">
                    <strong>正解意義：</strong>
                    ${answerHtml}
                </div>
            </div>
        `;
    }).join('');
}

function renderKnowledgePenalties() {
    const summaryBody = document.getElementById('kbPenaltyTableBody');
    const searchEl = document.getElementById('kbPenaltySearch');
    const rawBody = document.getElementById('kbPenaltyRawBody');
    const rawCountEl = document.getElementById('kbPenaltyRawCount');

    const query = (searchEl ? searchEl.value : '').trim().toLowerCase();

    if (summaryBody) {
        const filteredSummary = PENALTY_SUMMARY_ROWS.filter(row => {
            if (!query) return true;
            return `${row.topic} ${row.item} ${row.penalty} ${row.refs}`.toLowerCase().includes(query);
        });
        summaryBody.innerHTML = filteredSummary.length > 0
            ? filteredSummary.map(row => `
                <tr>
                    <td><span class="badge-kb-cat">${row.topic}</span></td>
                    <td><strong>${row.item}</strong></td>
                    <td>${row.penalty}</td>
                    <td class="kb-refs">${row.refs}</td>
                </tr>
            `).join('')
            : '<tr><td colspan="4" class="kb-table-empty">無符合關鍵字的整理項目</td></tr>';
    }

    if (rawBody && typeof questionsData !== 'undefined') {
        const fineQuestions = questionsData.filter(q => {
            const ans = (q.options || []).filter(o => o.correct).map(o => o.text || '').join(' ');
            const combined = `${q.stem || ''} ${ans}`;
            const isFine = ['罰鍰', '吊扣', '吊銷', '道安講習', '記違規點數', '酒精鎖'].some(k => combined.includes(k));
            if (!isFine) return false;
            if (!query) return true;
            return `${q.id} ${combined}`.toLowerCase().includes(query);
        });

        if (rawCountEl) {
            rawCountEl.textContent = `共 ${fineQuestions.length} 題題庫罰則條目`;
        }

        rawBody.innerHTML = fineQuestions.length > 0
            ? fineQuestions.map(q => {
                const ans = (q.options || []).filter(o => o.correct).map(o => o.text || '').join(' / ');
                return `
                    <tr>
                        <td class="kb-refs">#${q.id}</td>
                        <td>${q.stem || '（請見題庫圖示）'}</td>
                        <td><strong class="kb-ans-highlight">${ans}</strong></td>
                    </tr>
                `;
            }).join('')
            : '<tr><td colspan="3" class="kb-table-empty">找不到符合的題庫罰則題目</td></tr>';
    }
}

function renderKnowledgePrecautions() {
    const body = document.getElementById('kbPrecautionTableBody');
    const searchEl = document.getElementById('kbPrecautionSearch');
    if (!body) return;

    const query = (searchEl ? searchEl.value : '').trim().toLowerCase();
    const rows = PRECAUTION_ROWS.filter(row => {
        if (!query) return true;
        return `${row.topic} ${row.rule} ${row.trap} ${row.refs}`.toLowerCase().includes(query);
    });

    body.innerHTML = rows.length > 0
        ? rows.map(row => `
            <tr>
                <td><span class="badge-kb-cat">${row.topic}</span></td>
                <td>${row.rule}</td>
                <td class="kb-trap-cell">${row.trap}</td>
                <td class="kb-refs">${row.refs}</td>
            </tr>
        `).join('')
        : '<tr><td colspan="4" class="kb-table-empty">無符合關鍵字的注意事項</td></tr>';
}
