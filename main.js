document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".menu-button");
  const nav = document.querySelector(".nav");

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const opened = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(opened));
      menuButton.textContent = opened ? "×" : "☰";
    });
  }

  const viewer = document.querySelector(".viewer");
  if (viewer) {
    const viewerImage = viewer.querySelector("img");
    const closeButton = viewer.querySelector(".viewer-close");

    document.querySelectorAll(".gallery img").forEach((photo) => {
      photo.addEventListener("click", () => {
        viewerImage.src = photo.src;
        viewerImage.alt = photo.alt;
        viewer.classList.add("open");
        viewer.setAttribute("aria-hidden", "false");
      });
    });

    const closeViewer = () => {
      viewer.classList.remove("open");
      viewer.setAttribute("aria-hidden", "true");
      viewerImage.src = "";
    };
    closeButton.addEventListener("click", closeViewer);
    viewer.addEventListener("click", (event) => {
      if (event.target === viewer) closeViewer();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeViewer();
    });
  }

  const playButton = document.querySelector("#play-sound");
  const stopButton = document.querySelector("#stop-sound");
  const status = document.querySelector("#sound-status");
  if (playButton && stopButton && status) {
    let context;
    let oscillators = [];

    const stopSound = () => {
      oscillators.forEach((oscillator) => {
        try { oscillator.stop(); } catch (_) {}
      });
      oscillators = [];
      if (context) {
        context.close();
        context = null;
      }
      status.textContent = "Звук выключен.";
    };

    playButton.addEventListener("click", async () => {
      stopSound();
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        status.textContent = "Ваш браузер не поддерживает звук.";
        return;
      }
      context = new AudioContextClass();
      await context.resume();
      [600, 800, 600, 900].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime + index * 0.3;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.1, start + 0.03);
        gain.gain.setValueAtTime(0.1, start + 0.17);
        gain.gain.linearRampToValueAtTime(0, start + 0.23);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.25);
        oscillators.push(oscillator);
      });
      status.textContent = "Играет короткий радиосигнал.";
      window.setTimeout(() => { if (context) stopSound(); }, 1400);
    });

    stopButton.addEventListener("click", stopSound);
  }
  
  const apiButton = document.querySelector("#api-button");
  const apiResult = document.querySelector("#api-result");
  const apiSource = document.querySelector("#api-source");

  if (apiButton && apiResult) {
    apiButton.addEventListener("click", async () => {
      apiResult.textContent = "Загружаем информацию...";
      apiButton.disabled = true;

      try {
        const response = await fetch(
          "https://ru.wikipedia.org/api/rest_v1/page/summary/Владимир_Шухов"
        );

        if (!response.ok) {
          throw new Error("Ошибка загрузки данных");
        }

        const data = await response.json();

        apiResult.textContent = data.extract ||
          "Информация не найдена.";

        if (apiSource && data.content_urls?.desktop?.page) {
          apiSource.href = data.content_urls.desktop.page;
          apiSource.hidden = false;
        }

      } catch (error) {
        apiResult.textContent =
          "Не удалось загрузить информацию. Проверьте подключение к интернету.";
      } finally {
        apiButton.disabled = false;
      }
    });
  }
});
