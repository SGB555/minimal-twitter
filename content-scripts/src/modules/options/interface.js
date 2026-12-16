import { KeyTitleNotifications } from "../../../../storage-keys";
import selectors from "../../selectors";
import addStyles, { removeStyles } from "../utilities/addStyles";
import { getStorage } from "../utilities/storage";

// Function to change the title notification count
let nt; // Title Notifications timeout
let titleObserver;
let titleRunId = 0;

const disconnectTitleObserver = () => {
  if (titleObserver) {
    titleObserver.disconnect();
    titleObserver = undefined;
  }
};

export const changeTitleNotifications = (tf) => {
  const runId = ++titleRunId;

  const run = async () => {
    let setting = tf;

    if (!tf) {
      setting = await getStorage(KeyTitleNotifications);
      if (runId !== titleRunId) return;
    }

    // X's rewritten web app restores the notification count in document.title after
    // the extension removes it, so rewriting the title there would create an endless
    // mutation loop. Leave the tab title untouched on the rewritten app for now:
    // https://github.com/typefully/minimal-twitter/issues/271
    const isNewApp = document.documentElement.matches(selectors.newApp.root);

    // X's rewritten web app only has <link rel="icon">, so the favicon may be missing:
    // https://github.com/typefully/minimal-twitter/issues/267
    const favicon = document.querySelector('link[rel="shortcut icon"]');

    if (setting === "on") {
      favicon?.setAttribute("href", favicon.href.replace("twitter.ico", "twitter-pip.2.ico"));
    } else {
      if (!isNewApp) {
        if (document.title.charAt(0) === "(") {
          document.title = document.title.split(" ").slice(1).join(" ");
        }

        if (document.title.charAt(0) === "(") {
          document.title = document.title.split(" ").slice(1).join(" ");
        }
      }

      clearTimeout(nt);
      nt = setTimeout(() => {
        favicon?.setAttribute("href", favicon.href.replace("-pip.2", ""));
      });
    }

    return isNewApp;
  };

  disconnectTitleObserver();

  run().then((isNewApp) => {
    if (isNewApp || runId !== titleRunId) return;

    const target = document.querySelector("title");
    if (!target) return;

    titleObserver = new MutationObserver(() => {
      run();
    });
    titleObserver.observe(target, { subtree: true, characterData: true, childList: true });
  });
};

// Function to change to Inter Font
export const changeInterFont = (interFont) => {
  switch (interFont) {
    case "on":
      addStyles(
        "interFont",
        `
        @font-face {
          font-family: 'Inter';
          src: url('${chrome.runtime.getURL("fonts/inter-subset.woff2")}') format('woff2');
        }

        div, span, input, textarea {
          font-family: Inter, TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
        }
        `
      );
      break;

    case "off":
      removeStyles("interFont");
      break;
  }
};

// Function to change Tweet Button
export const changeTweetButton = (tweetButton) => {
  switch (tweetButton) {
    case "off":
      addStyles(
        "tweetButton",
        `
        ${selectors.tweetButton} {
          visibility: hidden;
        }
        `
      );
      break;

    case "on":
      removeStyles("tweetButton");
      break;
  }
};

export const changeHideSearchBar = (searchBar) => {
  switch (searchBar) {
    case "off":
      addStyles(
        "searchBar",
        `${selectors.searchBox} {
          display: none;
          visibility: hidden;
        }`
      );
      addStyles(
        "trendsHomeTimeline-more",
        `@media only screen and (min-width: 1265px) {
          ${selectors.rightSidebar} section[aria-labelledby^="accessible-list-"] {
            top: 12px !important;
          }
        }`
      );
      break;

    case "on":
      removeStyles("searchBar");
      // Keep the trends card's own top: unsetting it dropped the card below the sidebar's hidden sections
      removeStyles("trendsHomeTimeline-more");
      break;
  }
};

export const changeTransparentSearchBar = (transparentSearch) => {
  switch (transparentSearch) {
    case "on":
      addStyles(
        "transparentSearch",
        `
        ${selectors.searchBox} > div:nth-child(1) > div {
          background-color: transparent;
          /* Keep the border's dimensions so toggling this setting never shifts the search layout. */
          border-color: transparent;
        }
        `
      );
      break;

    case "off":
      removeStyles("transparentSearch");
      break;
  }
};
