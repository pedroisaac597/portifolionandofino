// Vitrine do topo: troca o exemplo conforme o ramo escolhido
(() => {
  const vitrine = document.querySelector("[data-vitrine]");
  if (!vitrine) return;

  const desktop = vitrine.querySelector("[data-desktop]");
  const celular = vitrine.querySelector("[data-celular]");
  const link = vitrine.querySelector("[data-link]");
  const ramos = [...vitrine.querySelectorAll("[data-tela]")];
  const caminho = (tela, tipo) => `assets/telas/${tela}-${tipo}.webp`;

  ramos.forEach((botao) => {
    botao.addEventListener("click", () => {
      const { tela, nome } = botao.dataset;
      ramos.forEach((r) => r.setAttribute("aria-pressed", String(r === botao)));
      desktop.src = caminho(tela, "desktop");
      desktop.alt = `Exemplo de site no computador: ${nome}`;
      celular.src = caminho(tela, "celular");
      celular.alt = `O mesmo site no celular: ${nome}`;
      link.href = `conceitos/${tela}.html`;
    });
  });

  // Carrega as outras telas depois da página, para a troca ser imediata
  window.addEventListener("load", () => {
    ramos.slice(1).forEach(({ dataset }) => {
      new Image().src = caminho(dataset.tela, "desktop");
      new Image().src = caminho(dataset.tela, "celular");
    });
  });
})();
