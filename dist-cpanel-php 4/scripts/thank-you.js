(function () {
  function readReturnParams() {
    const raw = String(window.location.search || "")
      .replace(/^\?/, "")
      .replace(/\?/g, "&");
    return new URLSearchParams(raw);
  }

  function cleanRef(value) {
    return String(value || "")
      .split(/[?&#]/)[0]
      .trim();
  }

  const params = readReturnParams();
  const txRef = cleanRef(
    params.get("tx_ref") ||
      params.get("txRef") ||
      params.get("cavemen_tx_ref") ||
      params.get("ref"),
  );
  const transactionId = cleanRef(params.get("transaction_id") || params.get("transactionId") || "");
  const paymentStatus = cleanRef(params.get("status") || "");

  const statusRoot = document.querySelector("[data-thankyou-status]");
  const downloadRow = document.querySelector("[data-thankyou-download]");
  const downloadLink = document.querySelector("[data-ticket-pdf-link]");
  const pollNote = document.querySelector("[data-thankyou-poll-note]");

  function setDownloadVisible(visible) {
    if (!downloadRow) {
      return;
    }
    downloadRow.hidden = !visible;
  }

  function setPollNote(visible, text) {
    if (!pollNote) {
      return;
    }
    if (typeof text === "string") {
      pollNote.textContent = text;
    }
    pollNote.hidden = !visible;
  }

  if (!txRef) {
    if (statusRoot) {
      statusRoot.textContent =
        "We could not read your payment reference in the URL. Check your email for your ticket, or contact info@cavemen.africa.";
    }
    setDownloadVisible(false);
    setPollNote(false);
    return;
  }

  if (statusRoot) {
    statusRoot.textContent = "Confirming your payment and ticket…";
  }
  setDownloadVisible(false);
  setPollNote(true, "If the button is not ready yet, wait a few seconds while we confirm your payment.");

  const maxAttempts = 45;
  let attempt = 0;
  let downloadBusy = false;

  function ticketPdfUrl(payload) {
    if (payload && payload.pdfUrl) {
      return payload.pdfUrl;
    }
    return window.cavemenApiEndpoint("asali-ticket-pdf", { tx_ref: txRef });
  }

  function showReady(payload) {
    if (statusRoot) {
      statusRoot.textContent = `Thanks for your payment, ${payload.fullName || "friend"}. Your ticket is ready.`;
    }
    if (downloadLink) {
      downloadLink.href = ticketPdfUrl(payload);
    }
    setDownloadVisible(true);
    setPollNote(false);
  }

  function showDownloadProblem(message) {
    if (statusRoot) {
      statusRoot.textContent = message;
    }
    if (downloadLink) {
      downloadLink.href = ticketPdfUrl();
    }
    setDownloadVisible(true);
    setPollNote(true, "If download fails, wait a few seconds and try again.");
  }

  async function downloadTicket(event) {
    if (!downloadLink) {
      return;
    }
    const href = downloadLink.getAttribute("href") || "";
    if (!href || href === "#") {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    if (downloadBusy) {
      return;
    }
    downloadBusy = true;
    downloadLink.setAttribute("aria-busy", "true");
    try {
      const res = await fetch(href, { cache: "no-store" });
      const type = (res.headers.get("content-type") || "").toLowerCase();
      if (!res.ok || type.indexOf("application/pdf") === -1) {
        throw new Error("Ticket PDF was not returned.");
      }
      const blob = await res.blob();
      const disposition = res.headers.get("content-disposition") || "";
      const match = disposition.match(/filename="([^"]+)"/i);
      const filename =
        (match && match[1]) || downloadLink.getAttribute("download") || "cavemen-ticket.pdf";
      const objectUrl = URL.createObjectURL(blob);
      const saver = document.createElement("a");
      saver.href = objectUrl;
      saver.download = filename;
      document.body.appendChild(saver);
      saver.click();
      saver.remove();
      window.setTimeout(function () {
        URL.revokeObjectURL(objectUrl);
      }, 1000);
      if (statusRoot && statusRoot.textContent.indexOf("could not be downloaded") !== -1) {
        statusRoot.textContent = "Your ticket PDF is downloading.";
      }
    } catch (e) {
      console.error(e);
      showDownloadProblem(
        "The ticket PDF could not be downloaded. Wait a few seconds and try again, or check your email.",
      );
    } finally {
      downloadBusy = false;
      downloadLink.removeAttribute("aria-busy");
    }
  }

  if (downloadLink) {
    downloadLink.addEventListener("click", downloadTicket);
  }

  async function poll() {
    try {
      const query = { tx_ref: txRef };
      if (transactionId) {
        query.transaction_id = transactionId;
      }
      if (paymentStatus) {
        query.status = paymentStatus;
      }
      const res = await fetch(window.cavemenApiEndpoint("asali-payment-status", query), {
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(String(res.status));
      }
      const data = await res.json();
      if (data.ticketReady && data.pdfUrl) {
        showReady(data);
        return;
      }
      attempt += 1;
      if (attempt < maxAttempts) {
        window.setTimeout(poll, 2000);
        return;
      }
      showDownloadProblem(
        "We could not confirm the ticket in time. You will still receive the ticket by email, or use Download to try the PDF after payment is confirmed.",
      );
    } catch (e) {
      console.error(e);
      attempt += 1;
      if (attempt < maxAttempts) {
        window.setTimeout(poll, 2000);
        return;
      }
      showDownloadProblem(
        "We could not reach the server to confirm your ticket. Check your email, or try refreshing this page.",
      );
    }
  }

  void poll();
})();
