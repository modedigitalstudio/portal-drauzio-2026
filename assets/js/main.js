(function () {
	/* theme */
	const KEY = "dv-theme";
	const btn = document.getElementById("themeToggle");
	const prefers = window.matchMedia("(prefers-color-scheme: dark)").matches;
	function apply(t) {
		document.documentElement.setAttribute("data-theme", t);
		btn.textContent = t === "dark" ? "☀" : "☾";
	}
	apply(localStorage.getItem(KEY) || (prefers ? "dark" : "light"));
	btn.addEventListener("click", () => {
		const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
		localStorage.setItem(KEY, next);
		apply(next);
	});

	/* drawer */
	const drawer = document.getElementById("drawer"),
		overlay = document.getElementById("overlay"),
		open = document.getElementById("menuBtn"),
		close = document.getElementById("menuClose");
	function setDrawer(on) {
		document.body.classList.toggle("drawer-open", on);
		drawer.setAttribute("aria-hidden", String(!on));
		open.setAttribute("aria-expanded", String(on));
		(on ? close : open).focus();
	}
	open.addEventListener("click", () => setDrawer(true));
	close.addEventListener("click", () => setDrawer(false));
	overlay.addEventListener("click", () => setDrawer(false));
	document.addEventListener("keydown", e => {
		if (e.key === "Escape" && document.body.classList.contains("drawer-open")) setDrawer(false);
	});

	/* sliders */
	document.querySelectorAll(".snav-btn").forEach(b => {
		b.addEventListener("click", () => {
			const el = document.getElementById(b.dataset.target);
			if (!el) return;
			const dir = Number(b.dataset.slide);
			if (el.dataset.loop && dir < 0 && el.scrollLeft < 60) {
				const n = Number(el.dataset.setlen);
				el.scrollLeft += el.children[n].offsetLeft - el.children[0].offsetLeft;
			}
			el.scrollBy({ left: el.clientWidth * 0.8 * dir, behavior: "smooth" });
		});
	});

	/* documentários: slider expansível (padrão Stripe "What's happening") —
     card ativo largo, demais em faixas graduadas; legenda + CTA trocam abaixo */
	const XDOCS = [
		{ s: "A Vida é Uma Maratona", d: "O dr. Drauzio mostra um lado de si que poucos conhecem: a infância no Brás, o trabalho como oncologista, a campanha contra a aids e a relação profunda com a corrida. Já disponível no YouTube.", u: "https://drauziovarella.uol.com.br/a-vida-e-uma-maratona/" },
		{ s: "Câncer no Brasil: luta e desafios", d: "Pacientes, médicos e pesquisadores diante do desafio de enfrentar o câncer no país — uma parceria com o Instituto Lado a Lado pela Vida." },
		{ s: "Belterra: cirurgias no meio da Amazônia", d: "A rotina das equipes de saúde que cruzam o Tapajós para levar cirurgias, exames e atendimento a comunidades isoladas do Pará." },
		{ s: "Quantos Dias, Quantas Noites", d: "Um retrato sensível do tempo de quem espera: a relação entre pacientes, diagnósticos e a passagem dos dias." },
		{ s: "Rio Doce, Rio Morto", d: "A tragédia ambiental do Rio Doce e suas consequências para a saúde das comunidades ribeirinhas." },
		{ s: "Deus e o Diabo em Cima da Muralha", d: "Histórias da Casa de Detenção de São Paulo, território onde o dr. Drauzio trabalhou como médico voluntário por mais de uma década." },
		{ s: "Doença falciforme: como é conviver com a dor?", d: "A doença genética mais comum do Brasil ainda é invisível para a maioria — pacientes contam como é viver entre as crises." },
	];
	const xrow = document.getElementById("xrow");
	if (xrow) {
		const xcards = [...xrow.children],
			xinfo = document.getElementById("xinfo"),
			xtitle = document.getElementById("xtitle"),
			xdesc = document.getElementById("xdesc"),
			xbtn = document.querySelector(".xbtn"),
			N = xcards.length;
		let xi = 0,
			animating = false;
		const dist = (i, x) => (i - x + N) % N;
		function xcap(fade) {
			const set = () => {
				xtitle.textContent = XDOCS[xi].s;
				xdesc.textContent = XDOCS[xi].d;
				xbtn.href = XDOCS[xi].u || "#";
				xinfo.style.opacity = 1;
			};
			if (fade) {
				xinfo.style.opacity = 0;
				setTimeout(set, 200);
			} else set();
		}
		/* d=0 ativo · d intermediário = faixa graduada · última distância = oculto */
		const cls = d => (d === 0 ? "act" : d === N - 1 ? "hid" : "d" + Math.min(d, 4));
		function paint() {
			xcards.forEach((c, i) => {
				const d = dist(i, xi);
				c.classList.remove("act", "d1", "d2", "d3", "d4", "hid", "exit");
				c.classList.add(cls(d));
				c.style.order = d;
				c.setAttribute("aria-current", String(d === 0));
			});
		}
		const reflow = () => void xrow.offsetWidth;
		/* coreografia Stripe + loop infinito:
       avançar = os cards passados deslizam para a esquerda e somem,
       depois reaparecem crescendo no fim da fila; voltar = o card entra
       crescendo pela esquerda. Ordem/classes por distância cíclica. */
		function xgo(target, back) {
			target = (target + N) % N;
			if (animating || target === xi) return;
			animating = true;
			const old = xi;
			xi = target;
			if (!back) {
				const dT = dist(target, old);
				xcards.forEach((c, i) => {
					c.classList.remove("act", "d1", "d2", "d3", "d4", "hid");
					if (dist(i, old) < dT) c.classList.add("exit");
					else c.classList.add(cls(dist(i, xi)));
					c.setAttribute("aria-current", String(i === xi));
				});
				setTimeout(() => {
					const exited = xcards.filter(c => c.classList.contains("exit"));
					xcards.forEach(c => c.classList.add("notrans"));
					paint();
					exited.forEach(c => c.classList.add("pre"));
					reflow();
					xcards.forEach(c => c.classList.remove("notrans"));
					exited.forEach(c => c.classList.remove("pre"));
					setTimeout(() => {
						animating = false;
					}, 580);
				}, 590);
			} else {
				const inc = xcards[xi];
				inc.classList.add("notrans", "pre");
				inc.style.order = "-1";
				reflow();
				inc.classList.remove("notrans");
				xcards.forEach((c, i) => {
					c.classList.remove("act", "d1", "d2", "d3", "d4", "hid");
					c.classList.add(cls(dist(i, xi)));
					c.setAttribute("aria-current", String(i === xi));
				});
				inc.classList.remove("pre");
				setTimeout(() => {
					xcards.forEach(c => c.classList.add("notrans"));
					paint();
					reflow();
					xcards.forEach(c => c.classList.remove("notrans"));
					animating = false;
				}, 590);
			}
			xcap(true);
		}
		xcards.forEach((c, i) =>
			c.addEventListener("click", () => {
				if (i !== xi) xgo(i);
			}),
		);
		document.getElementById("xprev").addEventListener("click", () => xgo(xi - 1, true));
		document.getElementById("xnext").addEventListener("click", () => xgo(xi + 1));
		paint();
		xcap(false);
	}

	/* guias: busca com autocomplete */
	const DOENCAS = ["Alzheimer", "Anemia", "Ansiedade", "Artrite", "Asma", "Autismo (TEA)", "AVC (derrame)", "Bronquite", "Câncer de mama", "Câncer de pâncreas", "Câncer de próstata", "Catapora", "Caxumba", "Chikungunya", "Cistite", "Colesterol alto", "Conjuntivite", "Covid-19", "Dengue", "Depressão", "Diabetes tipo 1", "Diabetes tipo 2", "Diarreia", "Endometriose", "Enxaqueca", "Esclerose múltipla", "Febre amarela", "Fibromialgia", "Gastrite", "Gripe (influenza)", "Hepatite", "Herpes", "Hipertensão (pressão alta)", "Hipotireoidismo", "HPV", "Infecção urinária", "Insônia", "Labirintite", "Lúpus", "Menopausa", "Obesidade", "Osteoporose", "Pneumonia", "Refluxo", "Rinite", "Sarampo", "Sífilis", "Síndrome do intestino irritável", "Sinusite", "TDAH", "Tuberculose", "Zika"];
	const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
	function attachAuto(inp, list) {
		let sel = -1,
			items = [];
		function closeList() {
			list.classList.remove("open");
			inp.setAttribute("aria-expanded", "false");
			sel = -1;
		}
		function render() {
			const q = norm(inp.value.trim());
			if (q.length < 2) {
				closeList();
				return;
			}
			items = DOENCAS.filter(d => norm(d).includes(q)).slice(0, 7);
			list.innerHTML = "";
			if (!items.length) {
				list.innerHTML = '<li class="none">Nenhum resultado — veja o índice A–Z</li>';
			} else {
				items.forEach(d => {
					const li = document.createElement("li");
					li.setAttribute("role", "option");
					const ix = norm(d).indexOf(q);
					li.innerHTML = d.slice(0, ix) + "<b>" + d.slice(ix, ix + q.length) + "</b>" + d.slice(ix + q.length);
					li.addEventListener("mousedown", e => {
						e.preventDefault();
						inp.value = d;
						closeList();
					});
					list.appendChild(li);
				});
			}
			list.classList.add("open");
			inp.setAttribute("aria-expanded", "true");
			sel = -1;
		}
		function mark() {
			[...list.children].forEach((li, i) => li.classList.toggle("sel", i === sel));
		}
		inp.addEventListener("input", render);
		inp.addEventListener("focus", render);
		inp.addEventListener("blur", () => setTimeout(closeList, 120));
		inp.addEventListener("keydown", e => {
			if (!list.classList.contains("open")) return;
			if (e.key === "ArrowDown") {
				e.preventDefault();
				sel = Math.min(sel + 1, items.length - 1);
				mark();
			} else if (e.key === "ArrowUp") {
				e.preventDefault();
				sel = Math.max(sel - 1, 0);
				mark();
			} else if (e.key === "Enter" && sel >= 0) {
				e.preventDefault();
				inp.value = items[sel];
				closeList();
			} else if (e.key === "Escape") {
				closeList();
			}
		});
	}
	attachAuto(document.getElementById("gsearch-input"), document.getElementById("gsearch-list"));
	attachAuto(document.getElementById("hsearch"), document.getElementById("hsearch-list"));

	/* busca global: painel desliza abaixo do menu */
	const sbtn = document.getElementById("searchBtn"),
		spanel = document.getElementById("spanel"),
		hin = document.getElementById("hsearch"),
		scl = document.getElementById("searchClose");
	function setSearch(on) {
		document.body.classList.toggle("search-open", on);
		spanel.setAttribute("aria-hidden", String(!on));
		sbtn.setAttribute("aria-expanded", String(on));
		if (on) setTimeout(() => hin.focus(), 140);
		else {
			hin.value = "";
			hin.blur();
		}
	}
	sbtn.addEventListener("click", () => setSearch(!document.body.classList.contains("search-open")));
	scl.addEventListener("click", () => {
		setSearch(false);
		sbtn.focus();
	});
	document.addEventListener("keydown", e => {
		if (e.key === "Escape" && document.body.classList.contains("search-open")) setSearch(false);
	});
	document.addEventListener("click", e => {
		if (document.body.classList.contains("search-open") && !e.target.closest("header")) setSearch(false);
	});

	/* real photos from drauziovarella.uol.com.br CDN (gradient stays as fallback) */
	const B = "https://portaldrauziovarella.nyc3.digitaloceanspaces.com/wp-content/uploads/";
	const T = "https://drauziovarella.uol.com.br/wp-content/themes/drauziovarella2025/assets/images/";
	const P = {
		lead: "2026/06/10150602/Depositphotos_755026854_XL-copia2.jpg",
		g2: "2026/02/10152409/Depositphotos_11584746_XL-copia2-1000x563.jpg",
		g3: "2026/02/13132404/Depositphotos_42923809_XL-copia2-1000x563.jpg",
		g4: "2026/03/05111349/Depositphotos_337854462_XL-copia2-1000x563.jpg",
		g5: "2026/03/13133823/Depositphotos_403950358_XL-copia2-1000x563.jpg",
		g6: "2026/03/18190919/Depositphotos_521319404_XL-copia2-1000x563.jpg",
		g7: "2026/03/23201516/Depositphotos_651620848_XL-copia2-1000x563.jpg",
		g8: "2026/01/06165404/Depositphotos_21302579_XL-copia2-1000x563.jpg",
		g9: "2025/12/03171708/Depositphotos_272977492_XL-copia2-1000x563.jpg",
		g10: "2025/12/17132607/Depositphotos_5788047_XL-copia-2-1000x563.jpg",
		g11: "2025/11/19185614/Depositphotos_318942128_XL-copia2-1000x563.jpg",
		g12: "2025/05/27113943/Depositphotos_530734450_XL-copia2-1000x563.jpg",
		g13: "2024/12/09140535/Depositphotos_623884336_L-1-1-1000x563.jpg",
		g14: "2024/12/11195602/Depositphotos_546237892_XL-copia2-1000x563.jpg",
		g15: "2024/05/07112029/Depositphotos_56978489_XL-Copia-1000x563.jpg",
		g16: "2025/04/24165945/Depositphotos_120442234_L-1-1-1000x563.jpg",
		g17: "2025/04/16142754/Depositphotos_620927784_XL-copia2-1000x563.jpg",
		muscle: "2026/03/06121148/2026_03_DRAUZIO_FRIA_Aerobico-e-mais-eficaz-do-que-musculacao-para-tratamento-da-artrose_1200X676_JuliaLarson-1000x563.jpg",
		runner: "2025/12/03113023/2025_11_DRAUZIO_FRIA_Runners-face-a-corrida-faz-o-rosto-envelhecer-mais-rapido_1200x676_24K-Production-1000x563.jpg",
		dengue: "2025/04/24153526/2025_04_DRAUZIO_RD_Materia_Ilustrada_Dengue_atividade_ar_livre_thumb-1-1000x563.jpg",
		chikun: "2025/04/14175604/2025_04_DRAUZIO_YT_COLUNA_Chikungunya_01-1000x563.jpg",
		nausea: "2026/02/02141943/2026_01_DRAUZIO_YT_COLUNA_Nausea_durante_treino_02-1536x864.jpg",
		memoria: "2025/02/14155006/2025_02_DRAUZIO_TENA_MATERIA_ILUSTRADA_fMemoria_idade_thumb-1000x563.jpg",
		social: "2025/01/30170903/2025_01_DRAUZIO_YT_COLUNA_Socializacao_e_idade_01-1536x864.jpg",
		centen: "2025/01/23160439/2025_01_DRAUZIO_YT_COLUNA_Super_centenarios_zonas_azuis.jpg_03-1000x563.jpg",
		desafio: "2025/07/29110814/2025_07_DRAUZIO_RD_Materia_Ilustradas_Desafios_acesso_saude_3a_idade_Thumb-1000x563.png",
		cuidad: "2026/03/27112557/2026_03_DRAUZIO_TENA_YT_SST_Cuidadores_03-1000x563.jpg",
		ativo: "2026/01/09115301/Envelhecimentoativo_thumb-1536x864.png",
		falsa: "2025/04/28171142/2025_04_DRAUZIO_RD_YT_COLUNA_falsa_recuperacao_01-1536x864.jpg",
		gripe: "2025/04/22162757/2025_04_DRAUZIO_SANOFI_YT_X_PERGUNTAS_Tudo_sobre_gripe_01-1536x864.jpg",
		polis: "2023/10/16143650/2023_10_DRAUZIO_SITE_FRIA_O-que-e-a-polissonografia_1200x676_AndreLozovyi-1000x563.jpg",
		transpro: "2026/03/26113553/2026_03_DRAUZIO_FRIA_Mulheres-trans-tambem-podem-ter-cancer-de-prostata_1200X676_NewAfrica-1000x563.jpg",
		envelh: "2025/03/28130521/2025_03_DRAUZIO_RD_MATERIA_ILUSTRADA_Quando_comecamos_envelhecer_thumb-1000x563.jpg",
		dcast1: "2026/03/18110044/2026_03_DRAUZIO_YT_DCAST_thumb_Ludopatia_01-1536x864.jpg",
		dcast2: "2026/03/23182735/2026_03_DRAUZIO_QIAGEN_YT_DCAST_thumb_Tuberculose_02-1536x864.jpg",
		dcast3: "2025/04/30102906/2025_04_DRAUZIO_RD_YT_DCAST_thumb_Cenario_dengue_brasil_02-1000x563.jpg",
		dcast4: "2026/04/10115507/2026_02_DRAUZIO_SUPERA_YT_DCAST_thumb_Estimulacao_cognitiva_02-1000x563.jpg",
		dcast5: "2026/05/27114801/2026_05_DRAUZIO_YT_DCAST_Analfabetismo-funcional-e-saude-T2-1000x563.jpg",
		mari1: "2025/01/15190127/2025_01_DRAUZIO_YT_MARI_ENTREVISTA_Maria_da_Penha_thumb_01-1000x563.jpg",
		sst: "2026/05/13163801/2026_03_DRAUZIO_TENA_YT_SST_O-que-e-saude-de-verdade-T1-1000x563.jpg",
		/* documentários reais (capas do site) */
		mcapa: "2025/11/19083650/capafilme-maratona.jpg",
		vencer: "2024/11/28100624/2024_11_DRAUZIO_LADO_A_LADO_YT_Doc_Vencer_o_Cancer_thumb-otimizada-1.jpg",
		belterra: T + "belterra-capa.jpg",
		qdias: T + "maxresdefault.jpg",
		deusdiabo: T + "VbTMV1-0BTk-SD.jpg",
		aborto: T + "tyKDUrx7ZzM-SD.jpg",
		falci: T + "XZXOnFJhr9o-SD.jpg",
		riodoce: T + "92kDMcz9ISE-HQ.jpg",
		psoriase: T + "psoriase.jpg",
		alivio: T + "alivio.jpg",
		osistema: T + "0pH2vigt-70-HD.jpg",
		sertao: T + "sertao1.jpg",
		vacseries: T + "BylqsLsYQ-k-HD.jpg",
		tempo: T + "tempo1.jpg",
	};
	const U = k => (P[k].startsWith("http") ? P[k] : B + P[k]);
	function setImgs(sel, keys) {
		document.querySelectorAll(sel).forEach((el, i) => {
			const k = keys[i];
			if (!k || !P[k]) return;
			el.classList.add("img");
			el.style.backgroundImage = `url('${U(k)}'), linear-gradient(135deg, var(--ph-a,#cfcbc8), var(--ph-b,#9c9694))`;
		});
	}
	setImgs(".lead > .ph", ["lead"]);
	setImgs(".sec-story .ph", ["dengue", "ativo"]);
	setImgs(".feat .ph", ["muscle", "g17", "g5", "g14"]);
	setImgs(".hub .lead-card .ph", ["runner", "g11"]);
	setImgs(".hub .row .ph", ["g15", "g16", "g9", "g4", "g6", "g2"]);
	setImgs("#s1 .ph", ["falsa", "desafio", "ativo", "centen", "cuidad", "gripe"]);
	setImgs(".promo-y .poster .ph", ["mcapa"]);
	setImgs(".promo-d .poster .ph", ["mari1"]);
	setImgs(".spot-item .ph", ["muscle", "transpro", "cuidad", "sst"]);
	setImgs(".epanel .ep-photo", ["transpro"]);
	setImgs(".epanel .ep-mini .ph", ["cuidad", "sst"]);
	setImgs(".ekeep .ek-lead .ph", ["runner"]);
	setImgs(".ekeep .ek-card .ph", ["g4", "g5", "g6", "g7"]);
	setImgs(".vid-lead > .ph", ["social"]);
	setImgs("#s2 .ph", ["nausea", "g10", "g7", "chikun"]);
	setImgs(".epi .ph", ["dcast1", "dcast2", "dcast3", "dcast4", "dcast5"]);
	setImgs(".xrow .art", ["mcapa", "vencer", "belterra", "qdias", "riodoce", "deusdiabo", "falci"]);
	setImgs("#s4 .ph", ["aborto", "psoriase", "alivio", "osistema", "sertao", "vacseries", "tempo"]);
	/* rail infinito: duplica o conjunto e teleporta na emenda (depois das imagens) */
	const rail = document.getElementById("s4");
	if (rail) {
		const setLen = rail.children.length;
		rail.innerHTML += rail.innerHTML;
		rail.dataset.loop = "1";
		rail.dataset.setlen = String(setLen);
		const span = () => rail.children[setLen].offsetLeft - rail.children[0].offsetLeft;
		const wrap = () => {
			const s = span();
			if (rail.scrollLeft >= s) rail.scrollLeft -= s;
		};
		if ("onscrollend" in window) rail.addEventListener("scrollend", wrap);
		else {
			let t;
			rail.addEventListener(
				"scroll",
				() => {
					clearTimeout(t);
					t = setTimeout(wrap, 150);
				},
				{ passive: true },
			);
		}
	}
	setImgs("#s3 .ph", ["dengue", "transpro", "g6", "polis", "runner", "memoria"]);
	setImgs("#s5 .ph", ["dengue", "polis", "runner", "gripe", "nausea", "g12", "chikun"]);
	setImgs(".tri article .ph", ["polis", "g12", "muscle"]);
	setImgs(".ult-list .row .ph", ["g10", "g17", "g3", "g8", "g9", "g16"]);

	/* opinion avatars: real faces cropped out of the portal's video thumbs
     (key, background-size, background-position tuned per face) */
	const AVA = [
		[".op-leads .opc:nth-child(1) .ava", "centen", "280% auto", "100% 12%"],
		[".op-leads .opc:nth-child(2) .ava", "mari1", "540% auto", "40% 54%"],
		[".op-more .opc:nth-child(1) .ava", "sst", "625% auto", "90% 3%"],
		[".op-more .opc:nth-child(2) .ava", "sst", "525% auto", "84% 73%"],
		[".op-more .opc:nth-child(3) .ava", "gripe", "405% auto", "30% 34%"],
		[".op-more .opc:nth-child(4) .ava", "cuidad", "435% auto", "92% 76%"],
	];
	AVA.forEach(([s, k, size, pos]) => {
		const el = document.querySelector(s);
		if (!el || !P[k]) return;
		el.classList.add("img");
		el.style.backgroundImage = `url('${U(k)}')`;
		el.style.backgroundSize = size;
		el.style.backgroundPosition = pos;
	});

	/* últimas: carregar mais (um lote no protótipo) */
	const MORE_ULT = [
		["Saúde Mental", "Síndrome do impostor: quando a autocrítica vira sabotagem", "g4", "há 8 horas · 24 de junho de 2026, 06h20"],
		["Alimentação", "Café faz bem ou mal? O que dizem os estudos mais recentes", "g5", "há 9 horas · 24 de junho de 2026, 05h25"],
		["Exercícios Físicos", "Treino de mobilidade: o elo esquecido entre força e longevidade", "muscle", "há 10 horas · 24 de junho de 2026, 04h30"],
		["Oncologia", "Rastreamento do câncer de pulmão: quem deve fazer tomografia", "g7", "há 11 horas · 24 de junho de 2026, 03h05"],
	];
	const lm = document.getElementById("loadMore");
	if (lm)
		lm.addEventListener("click", () => {
			const list = document.querySelector(".ult-list");
			MORE_ULT.forEach(([k, t, img, m]) => {
				const a = document.createElement("article");
				a.className = "row";
				a.innerHTML = `<a class="ph img" href="#" aria-hidden="true" tabindex="-1"></a><div><a class="kicker" href="#">${k}</a><h4><a class="title-link" href="#">${t}</a></h4><p class="meta">${m}</p></div>`;
				a.querySelector(".ph").style.backgroundImage = `url('${U(img)}'), linear-gradient(135deg,#cfcbc8,#9c9694)`;
				list.appendChild(a);
			});
			lm.textContent = "Você está em dia ✓";
			lm.disabled = true;
		});

	/* web story player — simulação do formato Google Web Stories:
     páginas 9:16, barras de progresso segmentadas, toque/setas, avanço automático */
	const STORIES = [
		{
			t: "Dengue",
			pages: [
				{ img: "dengue", k: "Web Story · Dengue", h: "Os sinais de alarme da dengue", p: "Toque para ver o que exige atendimento imediato →" },
				{ img: "falsa", h: "Dor abdominal intensa e contínua", p: "Atenção entre o 3º e o 7º dia, quando a febre cede — é quando a doença pode se agravar." },
				{ img: "g3", h: "Vômitos persistentes e sangramentos", p: "Sangramento de gengiva ou nariz, vômito com sangue ou fezes escuras: procure uma emergência." },
				{ img: "chikun", h: "Tontura ao levantar e pressão baixa", p: "Podem indicar extravasamento de plasma, a complicação mais perigosa da dengue." },
				{ img: "dengue", h: "Na dúvida, procure atendimento", p: "O guia completo da dengue está no Portal, com revisão médica.", cta: "Guia completo →" },
			],
		},
		{
			t: "Sono",
			pages: [
				{ img: "polis", k: "Web Story · Sono", h: "3 hábitos que sabotam sua noite", p: "Sem você perceber →" },
				{ img: "g10", h: "Telas até a hora de dormir", p: "A luz azul atrasa a liberação de melatonina. Desligue ao menos 1 hora antes." },
				{ img: "g14", h: "Cafeína depois das 16h", p: "A meia-vida da cafeína chega a 6 horas — o efeito invade a madrugada." },
				{ img: "polis", h: "Horários irregulares", p: "Dormir e acordar sempre no mesmo horário é o que mais regula o sono.", cta: "Leia no Portal →" },
			],
		},
		{
			t: "Hidratação",
			pages: [
				{ img: "g12", k: "Web Story · Hidratação", h: "Quanto de água você precisa por dia?", p: "A resposta não é um número mágico →" },
				{ img: "g6", h: "Entre 2 e 3 litros, incluindo alimentos", p: "Frutas, legumes e até o café contam para o total diário." },
				{ img: "g12", h: "Sede já é atraso", p: "Urina escura e boca seca indicam que você deveria ter bebido água antes.", cta: "Leia no Portal →" },
			],
		},
		{
			t: "Vacinas",
			pages: [
				{ img: "gripe", k: "Web Story · Vacinas", h: "O que muda no calendário 2026", p: "As novidades em 30 segundos →" },
				{ img: "g16", h: "HPV: faixa etária ampliada", p: "Reforço também para quem perdeu a dose na adolescência." },
				{ img: "gripe", h: "Adultos também têm calendário", p: "Tétano a cada 10 anos, hepatite B e febre amarela conforme a região.", cta: "Calendário completo →" },
			],
		},
		{
			t: "Postura",
			pages: [
				{ img: "muscle", k: "Web Story · Postura", h: "Alongamentos de 2 minutos", p: "Para quem trabalha sentado →" },
				{ img: "nausea", h: "Pescoço: 20 segundos por lado", p: "Incline a cabeça para os lados, sem forçar, mantendo os ombros soltos." },
				{ img: "muscle", h: "Levante a cada 50 minutos", p: "Dois minutos em pé já reduzem a sobrecarga na lombar.", cta: "Leia no Portal →" },
			],
		},
		{
			t: "Mitos",
			pages: [
				{ img: "g14", k: "Web Story · Mitos", h: "Chá detox emagrece?", p: "O que a ciência responde →" },
				{ img: "g4", h: "Não há evidência", p: 'Fígado e rins já fazem a "desintoxicação" — nenhum chá acelera isso.' },
				{ img: "muscle", h: "O que funciona de verdade", p: "Déficit calórico sustentável, sono em dia e atividade física regular.", cta: "Leia no Portal →" },
			],
		},
		{
			t: "Primeiros socorros",
			pages: [
				{ img: "g8", k: "Web Story · Primeiros socorros", h: "Engasgo: a manobra que salva vidas", p: "Passo a passo →" },
				{ img: "g9", h: "Reconheça o engasgo grave", p: "Quem não consegue falar, tossir nem respirar precisa de ajuda imediata." },
				{ img: "g8", h: "Manobra de Heimlich", p: "Abrace por trás, punho acima do umbigo, compressões rápidas para dentro e para cima.", cta: "Veja o passo a passo →" },
			],
		},
	];
	const sp = document.getElementById("storyPlayer");
	let spTimer = null,
		spPage = 0,
		spStory = null,
		spFocus = null;
	const DUR = 5000;
	function spStop() {
		if (spTimer) {
			clearTimeout(spTimer);
			spTimer = null;
		}
	}
	function spClose() {
		spStop();
		sp.hidden = true;
		sp.innerHTML = "";
		document.body.style.overflow = "";
		if (spFocus) spFocus.focus();
	}
	function spGo(n) {
		const pages = sp.querySelectorAll(".page"),
			bars = sp.querySelectorAll(".bars i");
		if (n < 0) n = 0;
		if (n >= pages.length) {
			spClose();
			return;
		}
		spPage = n;
		spStop();
		pages.forEach((pg, i) => pg.classList.toggle("on", i === n));
		bars.forEach((b, i) => {
			b.classList.remove("cur", "done");
			if (i < n) b.classList.add("done");
			if (i === n) b.classList.add("cur");
		});
		if (n < pages.length - 1) spTimer = setTimeout(() => spGo(n + 1), DUR);
	}
	function openStory(idx) {
		const st = STORIES[idx];
		if (!st) return;
		spStory = idx;
		spFocus = document.activeElement;
		sp.innerHTML = `<div class="stage">
      <div class="bars">${st.pages.map(() => "<i><b></b></i>").join("")}</div>
      <div class="sphead"><span class="t">PORTAL DRAUZIO · ${st.t}</span><button class="spclose" aria-label="Fechar story">✕</button></div>
      ${st.pages
	.map(
		pg => `<div class="page" style="background-image:url('${P[pg.img] ? U(pg.img) : ""}'),linear-gradient(135deg,#444,#111)">
        <div class="ptext">${pg.k ? `<span class="kicker">${pg.k}</span>` : ""}<h3>${pg.h}</h3><p>${pg.p}</p>${pg.cta ? `<a class="scta" href="#">${pg.cta}</a>` : ""}</div>
      </div>`,
	)
	.join("")}
      <div class="nav"><button class="pv" aria-label="Página anterior"></button><button class="nx" aria-label="Próxima página"></button></div>
    </div>`;
		sp.hidden = false;
		document.body.style.overflow = "hidden";
		sp.querySelector(".spclose").addEventListener("click", spClose);
		sp.querySelector(".nav .pv").addEventListener("click", () => spGo(spPage - 1));
		sp.querySelector(".nav .nx").addEventListener("click", () => spGo(spPage + 1));
		sp.addEventListener("click", e => {
			if (e.target === sp) spClose();
		});
		sp.querySelector(".spclose").focus();
		spGo(0);
	}
	document.addEventListener("keydown", e => {
		if (sp.hidden) return;
		if (e.key === "Escape") spClose();
		else if (e.key === "ArrowRight") {
			e.preventDefault();
			spGo(spPage + 1);
		} else if (e.key === "ArrowLeft") {
			e.preventDefault();
			spGo(spPage - 1);
		}
	});
	document.querySelectorAll("#s5 .slide").forEach((slide, i) => {
		const a = slide.querySelector("a.ph");
		if (!a) return;
		a.setAttribute("aria-label", "Abrir web story: " + (STORIES[i] ? STORIES[i].t : ""));
		a.addEventListener("click", e => {
			e.preventDefault();
			openStory(i);
		});
	});
})();
