# Interpreter App Test Script

A graduated English script for stress-testing an interpretation app. Each section targets a different challenge: pacing, numbers, idioms, technical jargon, accents, overlapping speech, and emotional tone.

각 섹션마다 영어 원문 아래에 한국어 참조 번역(reference translation)을 함께 실었습니다. 앱의 출력과 비교해서 정확도를 확인할 수 있어요. 참조 번역은 "정답"이 아니라 "자연스러운 한 가지 예시" 정도로 보시면 됩니다 — 통역에는 정답이 여러 개일 수 있습니다.

---

## Section 1 — Warm-up (slow, clear, everyday)

> Hello, and thank you for joining us today. My name is Sarah, and I'll be your guide for the next thirty minutes. Before we begin, please make sure your phone is on silent. If you have any questions during the presentation, just raise your hand and I'll be happy to help.

**🇰🇷 참조 번역:**
> 안녕하세요, 오늘 함께해 주셔서 감사합니다. 저는 사라(Sarah)라고 하고요, 앞으로 30분 동안 여러분을 안내해 드리겠습니다. 시작하기 전에 휴대폰을 무음으로 해 주시기 바랍니다. 발표 중에 궁금한 점이 있으시면 손을 들어 주세요. 기꺼이 도와드리겠습니다.

**Tests:** baseline accuracy, greetings, simple imperatives.

---

## Section 2 — Numbers, dates, and units

> The meeting is scheduled for March 14th, 2026, at 9:45 a.m. We expect about 1,275 attendees, which is roughly a 12.5% increase from last year. The venue is located at 487 West Brookline Avenue, on the third floor. Tickets cost $59.99, but members get a 20% discount.

**🇰🇷 참조 번역:**
> 회의는 2026년 3월 14일 오전 9시 45분으로 예정되어 있습니다. 참석자는 약 1,275명 정도로 예상되며, 이는 작년 대비 약 12.5% 증가한 수치입니다. 행사장은 웨스트 브루클라인 애비뉴 487번지 3층에 위치해 있습니다. 티켓 가격은 59.99달러이지만, 회원은 20% 할인을 받으실 수 있습니다.

**Tests:** number parsing, dates, decimals, percentages, addresses, currency.

---

## Section 3 — Conversational, with contractions and filler

> So, uh, I was telling Mark the other day — you know how he gets — and I said, "Look, I don't think we're gonna make the deadline if we keep going like this." And he was like, "Yeah, well, what do you want me to do about it?" I mean, honestly, sometimes I just don't know with him.

**🇰🇷 참조 번역:**
> 그게, 음, 며칠 전에 마크한테 얘기를 했거든요 — 걔 성격 알잖아요 — 그래서 내가 "야, 이런 식으로 계속 가면 마감 못 맞출 것 같아"라고 했더니, 걔가 "그래서 나보고 어쩌라고?" 이러는 거예요. 진짜 솔직히, 가끔은 걔를 어떻게 해야 할지 모르겠다니까요.

**Tests:** filler words, contractions, reported speech, casual register.

---

## Section 4 — Idioms and figurative language

> Honestly, this project has been a real rollercoaster. We were over the moon when we got the green light, but then it turned out to be a can of worms. Now we're just trying to keep our heads above water until the dust settles. Hopefully by Q3 we'll be out of the woods.

**🇰🇷 참조 번역:**
> 솔직히 이번 프로젝트는 정말 롤러코스터 같았어요. 처음 승인받았을 때는 뛸 듯이 기뻤는데, 막상 시작해 보니 손대기 시작하면 끝이 없는 골치 아픈 일이더라고요. 지금은 일단 사태가 진정될 때까지 간신히 버티고 있는 중이에요. 3분기쯤이면 한고비 넘기길 바라고 있습니다.

**💡 관용구 번역 노트:**
- *over the moon* → 뛸 듯이 기쁜
- *a can of worms* → 손대기 어려운 골치 아픈 일
- *keep our heads above water* → 간신히 버티다
- *until the dust settles* → 사태가 진정될 때까지
- *out of the woods* → 한고비 넘기다, 위기를 벗어나다

**Tests:** idiomatic expressions that don't translate literally.

---

## Section 5 — Technical / business vocabulary

> The Q1 EBITDA came in at 4.2 million, slightly below our forecast due to supply chain disruptions in the APAC region. We're recommending a pivot toward a SaaS-based subscription model, with a phased rollout starting in the second half of fiscal year 2026. The board will review the proposal at next Tuesday's offsite.

**🇰🇷 참조 번역:**
> 1분기 EBITDA(상각전영업이익)는 420만 달러를 기록했는데, 아시아·태평양(APAC) 지역의 공급망 차질로 인해 예상치를 소폭 하회했습니다. 저희는 SaaS(서비스형 소프트웨어) 기반 구독 모델로의 전환을 권고드리며, 2026 회계연도 하반기부터 단계적으로 도입하는 안을 제안합니다. 이사회는 다음 주 화요일 오프사이트 회의에서 이 제안을 검토할 예정입니다.

**Tests:** acronyms, business jargon, domain-specific terminology.

---

## Section 6 — Medical / legal (high precision required)

> The patient presents with persistent dyspnea on exertion and bilateral lower-extremity edema. We've ordered an echocardiogram and a BNP panel to rule out congestive heart failure. In the meantime, please continue the 40-milligram daily dose of furosemide and monitor blood pressure twice a day.

**🇰🇷 참조 번역:**
> 환자는 운동 시 지속적인 호흡곤란과 양쪽 하지 부종 증상을 보이고 있습니다. 울혈성 심부전을 배제하기 위해 심초음파 검사와 BNP 검사를 처방했습니다. 그 사이에는 푸로세마이드(furosemide) 40밀리그램을 1일 1회 투여하는 처방을 유지하시고, 혈압은 하루에 두 번 측정해 주시기 바랍니다.

**Tests:** medical terms, dosages, accuracy under high stakes.

---

## Section 7 — Fast speech (read at ~180 wpm)

> Okay so listen the train leaves at six fifteen sharp not six thirty like I said yesterday and we have to be at the station by six because the line at security is always insane on Fridays and if we miss this one the next one isn't until eight ten which would basically ruin the whole plan so please just be ready I'm not joking this time.

**🇰🇷 참조 번역:**
> 자 잘 들어요, 기차는 어제 내가 말한 6시 30분이 아니라 6시 15분 정각에 출발해요. 그래서 우리 6시까지는 역에 도착해야 돼요. 금요일에는 보안검색 줄이 항상 미친 듯이 길거든요. 만약 이걸 놓치면 다음 차는 8시 10분에야 있는데, 그러면 사실상 계획이 다 망가져요. 그러니까 진짜 준비하고 있어요, 이번엔 농담 아니에요.

**Tests:** rapid pacing, run-on sentences, no punctuation cues.

---

## Section 8 — Names and proper nouns

> The keynote will be delivered by Dr. Aoife Ní Bhriain from Trinity College Dublin, followed by a panel featuring Hiroshi Tanaka, Wojciech Kowalczyk, and Esperanza Quiñones-Vélez. The session is sponsored by Siemens, Bouygues, and Lufthansa Technik.

**🇰🇷 참조 번역:**
> 기조연설은 더블린 트리니티 칼리지의 이파 니 브리안(Aoife Ní Bhriain) 박사가 맡고, 이어서 다나카 히로시(田中博), 보이체흐 코발치크(Wojciech Kowalczyk), 에스페란사 키뇨네스-벨레스(Esperanza Quiñones-Vélez)가 참여하는 패널 토론이 진행됩니다. 본 세션은 지멘스(Siemens), 부이그(Bouygues), 루프트한자 테크닉(Lufthansa Technik)의 후원으로 진행됩니다.

**💡 발음 참고:**
- Aoife → "이파" (아일랜드 이름)
- Bouygues → "부이그" (프랑스 발음)
- Wojciech → "보이체흐" (폴란드 발음)

**Tests:** non-English names, transliteration, brand names.

---

## Section 9 — Emotional / nuanced tone

> I'm not angry. I'm just... disappointed. We talked about this — we talked about it so many times — and you promised. You looked me in the eye and you promised. And now you're standing here telling me it happened again? I don't even know what to say anymore.

**🇰🇷 참조 번역:**
> 나 화난 거 아니야. 그냥… 실망한 거지. 우리 이거에 대해서 얘기했잖아 — 그것도 한두 번이 아니고 — 너 약속했잖아. 내 눈을 똑바로 보면서 약속했잖아. 그런데 지금 와서 또 그런 일이 있었다고 말하는 거야? 이제 무슨 말을 해야 할지도 모르겠다.

**Tests:** pauses, emotional weight, tone preservation.

---

## Section 10 — Q&A simulation (back-and-forth)

> **Speaker A:** So based on the data, we're seeing a clear correlation between training hours and retention.
> **Speaker B:** Sorry, correlation or causation?
> **Speaker A:** Correlation, for now. We'd need a controlled study to claim causation.
> **Speaker B:** Right. And what's the sample size?
> **Speaker A:** Just over four hundred, drawn from the last two cohorts.

**🇰🇷 참조 번역:**
> **화자 A:** 데이터를 보면 교육 시간과 유지율 사이에 분명한 상관관계가 보입니다.
> **화자 B:** 잠깐만요, 상관관계인가요, 인과관계인가요?
> **화자 A:** 일단은 상관관계입니다. 인과관계라고 주장하려면 통제된 실험이 필요할 거예요.
> **화자 B:** 네. 그럼 표본 크기는 어느 정도죠?
> **화자 A:** 400명 조금 넘습니다. 최근 두 기수에서 추출한 데이터예요.

**Tests:** speaker switching, short turns, interruptions.

---

## Section 11 — Closing (long sentence, formal register)

> In conclusion, while there remain significant challenges ahead — not least the regulatory uncertainty in the European market and the ongoing volatility in raw material costs — we believe that the strategic investments we have made over the past eighteen months position the company to deliver sustained growth, meaningful margin expansion, and long-term value for our shareholders.

**🇰🇷 참조 번역:**
> 결론적으로, 앞으로도 유럽 시장의 규제 불확실성과 원자재 가격의 지속적인 변동성을 비롯한 상당한 도전 과제가 남아 있는 것은 사실입니다. 그러나 저희는 지난 18개월간 단행해 온 전략적 투자가 회사로 하여금 지속적인 성장, 의미 있는 마진 확대, 그리고 주주 여러분을 위한 장기적 가치 창출을 실현할 수 있는 기반을 마련했다고 확신합니다.

**Tests:** long subordinate clauses, formal vocabulary, sustained attention.

---

## Section 12 — Legal (contract / litigation)

> Pursuant to Section 8.2 of the Master Services Agreement executed on January 15th, 2025, the indemnifying party shall hold the indemnified party harmless from any and all claims, damages, liabilities, and reasonable attorneys' fees arising out of or in connection with a breach of the confidentiality provisions set forth herein. Notwithstanding the foregoing, this indemnification obligation shall not extend to claims resulting from the gross negligence or willful misconduct of the indemnified party. Any dispute arising under this Agreement shall be resolved through binding arbitration administered by the American Arbitration Association in accordance with its Commercial Arbitration Rules, with the seat of arbitration in Delaware. The prevailing party shall be entitled to recover its costs, including reasonable attorneys' fees, and the arbitrator's award shall be final and non-appealable, except on the limited grounds set forth in the Federal Arbitration Act.

**🇰🇷 참조 번역:**
> 2025년 1월 15일에 체결된 기본용역계약(Master Services Agreement) 제8.2조에 따라, 면책 의무자는 본 계약에 규정된 비밀유지 조항의 위반으로 인하여 또는 그와 관련하여 발생하는 모든 청구, 손해, 책임 및 합리적인 변호사 비용으로부터 면책 권리자를 면책하여야 한다. 다만 전항의 규정에도 불구하고, 본 면책 의무는 면책 권리자의 중과실(gross negligence) 또는 고의적 위법행위(willful misconduct)로 인하여 발생한 청구에는 적용되지 아니한다. 본 계약과 관련하여 발생하는 모든 분쟁은 미국중재협회(AAA)의 상사중재규칙에 따라 동 협회가 관리하는 구속력 있는 중재(binding arbitration)에 의하여 해결하며, 중재지는 델라웨어(Delaware)로 한다. 승소 당사자는 합리적인 변호사 비용을 포함한 비용을 회수할 권리를 가지며, 중재인의 판정은 연방중재법(Federal Arbitration Act)에 규정된 제한적 사유를 제외하고는 최종적이며 불복할 수 없다.

**💡 법률 용어 매핑:**
- *pursuant to* → ~에 따라
- *indemnify / hold harmless* → 면책하다
- *notwithstanding the foregoing* → 전항의 규정에도 불구하고
- *gross negligence* → 중과실
- *willful misconduct* → 고의적 위법행위
- *binding arbitration* → 구속력 있는 중재
- *prevailing party* → 승소 당사자
- *non-appealable* → 불복할 수 없는

**Tests:** legalese, Latin phrases, statutory references, long subordinate clauses, precise terminology where mistranslation has real consequences.

---

## Section 13 — Economics / finance (market commentary)

> The Federal Reserve's decision to hold the federal funds rate steady at 4.25 to 4.50 percent surprised few analysts, but the hawkish tone of Chair Powell's press conference triggered a sharp sell-off in long-duration Treasuries. The yield on the ten-year note rose 14 basis points to 4.62 percent, while the two-year, which is more sensitive to rate expectations, climbed to 4.81 percent — flattening the yield curve and reigniting recession concerns. Equity markets were mixed: the S&P 500 closed down zero point eight percent, dragged lower by rate-sensitive sectors like real estate and utilities, while financials outperformed on expectations of wider net interest margins. Meanwhile, core PCE inflation came in at 2.7 percent year-over-year, still above the Fed's 2 percent target, and quantitative tightening continues at a pace of 60 billion dollars per month. Goldman Sachs revised its end-of-year S&P target upward to 6,200, citing resilient corporate earnings and easing supply-side constraints, though they cautioned that a hard landing remains a non-trivial tail risk.

**🇰🇷 참조 번역:**
> 연방준비제도(Fed)가 연방기금금리를 4.25~4.50%로 동결하기로 한 결정은 시장 예상에서 크게 벗어나지 않았지만, 파월 의장의 기자회견에서 드러난 매파적(hawkish) 기조는 장기 국채에 대한 급격한 매도세를 촉발했습니다. 10년물 국채 금리는 14베이시스포인트(bp) 상승해 4.62%를 기록했고, 금리 기대에 더 민감한 2년물은 4.81%까지 올라 수익률 곡선이 평탄화되면서 경기 침체 우려가 다시 고개를 들었습니다. 주식시장은 혼조세를 보였습니다. S&P 500 지수는 부동산·유틸리티 등 금리 민감 업종이 지수를 끌어내리며 0.8% 하락 마감한 반면, 금융주는 순이자마진(NIM) 확대 기대에 힘입어 시장을 상회하는 성과를 냈습니다. 한편, 근원 개인소비지출(PCE) 물가는 전년 동기 대비 2.7%로 집계되어 여전히 연준의 목표치인 2%를 상회하고 있으며, 양적 긴축(QT)은 월 600억 달러 규모로 지속되고 있습니다. 골드만삭스는 견조한 기업 실적과 공급 측 제약 완화를 근거로 연말 S&P 500 목표치를 6,200으로 상향 조정했지만, 경착륙(hard landing) 가능성도 여전히 무시할 수 없는 꼬리위험(tail risk)으로 남아 있다고 경고했습니다.

**💡 금융 용어 매핑:**
- *federal funds rate* → 연방기금금리
- *hawkish / dovish* → 매파적 / 비둘기파적
- *basis points (bp)* → 베이시스포인트
- *yield curve flattening* → 수익률 곡선 평탄화
- *core PCE inflation* → 근원 개인소비지출 물가
- *quantitative tightening (QT)* → 양적 긴축
- *net interest margin (NIM)* → 순이자마진
- *hard landing* → 경착륙
- *tail risk* → 꼬리위험

**Tests:** central bank terminology, basis points vs. percentage points, yield curve concepts, sector names, ticker-style references, large numbers.

---

## Section 14 — Current affairs / geopolitics

> Tensions in the Red Sea escalated again this week after Houthi forces launched a fresh wave of drone and missile attacks against commercial shipping, prompting major carriers including Maersk and CMA CGM to once again reroute vessels around the Cape of Good Hope. The diversions are expected to add roughly ten to fourteen days to transit times between Asia and Europe and have already pushed container freight rates up more than thirty percent since the start of the quarter. In Brussels, EU foreign ministers are debating whether to expand the bloc's naval mission, Operation Aspides, while Washington has signaled it may impose secondary sanctions on entities facilitating Iranian arms transfers to the group. Separately, ceasefire negotiations in Doha appear to have stalled, with mediators from Qatar and Egypt warning that the window for a deal is, in their words, "rapidly closing." Meanwhile, climate envoys gathering ahead of COP31 in Belém are pushing for a binding agreement on fossil fuel phase-out language, though several major emitters — including India and Saudi Arabia — have already signaled strong resistance.

**🇰🇷 참조 번역:**
> 후티(Houthi) 반군이 상선을 겨냥한 드론·미사일 공격을 다시 한 차례 감행하면서 이번 주 홍해 일대의 긴장이 또다시 고조되었고, 이에 머스크(Maersk)와 CMA CGM 등 주요 해운사들은 또다시 선박 항로를 희망봉(Cape of Good Hope)으로 우회시키고 있습니다. 이번 우회 조치로 아시아-유럽 간 운송 기간이 약 10~14일 늘어날 것으로 예상되며, 컨테이너 운임은 이번 분기 들어 이미 30% 넘게 급등한 상태입니다. 브뤼셀에서는 EU 외무장관들이 EU의 해군 작전인 '아스피데스 작전(Operation Aspides)'의 확대 여부를 논의하고 있으며, 미국 워싱턴은 후티 측에 무기를 지원하는 이란 관련 단체들에 대해 2차 제재(secondary sanctions)를 부과할 가능성을 시사했습니다. 한편, 도하에서 진행 중이던 휴전 협상은 교착 상태에 빠진 것으로 보이며, 카타르와 이집트의 중재단은 협상의 기회가 자신들의 표현을 빌리자면 "빠르게 닫히고 있다"고 경고했습니다. 이와는 별도로, 브라질 벨렘(Belém)에서 열리는 COP31을 앞두고 모인 기후 특사들은 화석연료 단계적 퇴출(fossil fuel phase-out)에 관한 구속력 있는 합의를 촉구하고 있지만, 인도와 사우디아라비아를 비롯한 주요 배출국들은 이미 강한 반대 입장을 내비친 상태입니다.

**💡 시사 용어 매핑:**
- *Houthi forces* → 후티 반군
- *Cape of Good Hope* → 희망봉
- *secondary sanctions* → 2차 제재
- *ceasefire* → 휴전
- *fossil fuel phase-out* → 화석연료 단계적 퇴출
- *binding agreement* → 구속력 있는 합의

**Tests:** geographic and political proper nouns, organization names, indirect quotations, multi-clause sentences carrying dense factual content.

---

## Suggested test protocol

1. Run sections 1–3 first to confirm baseline behavior.
2. Test sections 4–6 to check idioms and domain vocabulary.
3. Stress-test with sections 7 and 10 (pacing, turn-taking).
4. Verify nuance preservation with sections 9 and 11.
5. Run sections 12–14 to evaluate domain-specific accuracy (legal / financial / current affairs).
6. For each section, log: latency, word error rate, and whether meaning was preserved (not just words).

## 평가 시 체크포인트 (한국어 기준)

번역기 결과를 참조 번역과 비교할 때 다음을 확인하세요:

- ✅ **정확성**: 숫자, 날짜, 고유명사가 정확한가?
- ✅ **자연스러움**: 직역체가 아닌, 한국어 화자가 실제로 말할 법한 문장인가?
- ✅ **전문용어**: 분야별 표준 용어를 사용하는가? (예: "연방기금금리" vs "페더럴 펀드 레이트")
- ✅ **존댓말/반말**: 맥락에 맞는 격식 수준인가? (Section 1·2·11은 존댓말, Section 3·9는 반말 권장)
- ✅ **뉘앙스**: 감정적 톤(Section 9), 빠른 구어체(Section 7) 등이 살아있는가?
- ✅ **누락**: 원문의 정보가 빠지지 않았는가?
