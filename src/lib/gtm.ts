export const GTM_ID = "GTM-PZC3627S";
export const CONSENT_STORAGE_KEY = "dt-consent";
export const CONSENT_OPEN_EVENT = "dt:open-consent";

export type ConsentPreferences = {
  version: 1;
  analytics: boolean;
  advertising: boolean;
  updatedAt: string;
  expiresAt: number;
};

export const consentSettings = (preferences: Pick<ConsentPreferences, "analytics" | "advertising">) => ({
  functionality_storage: "granted",
  security_storage: "granted",
  analytics_storage: preferences.analytics ? "granted" : "denied",
  ad_storage: preferences.advertising ? "granted" : "denied",
  ad_user_data: preferences.advertising ? "granted" : "denied",
  ad_personalization: preferences.advertising ? "granted" : "denied",
});

export const consentDefaultScript = \`
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('consent','default',{
  functionality_storage:'granted',
  security_storage:'granted',
  ad_storage:'denied',
  ad_user_data:'denied',
  ad_personalization:'denied',
  analytics_storage:'denied',
  wait_for_update:500
});
try {
  var raw = localStorage.getItem('\${CONSENT_STORAGE_KEY}');
  if (raw === 'granted' || raw === 'denied') {
    var legacyAllowed = raw === 'granted';
    gtag('consent','update',{
      analytics_storage:legacyAllowed ? 'granted' : 'denied',
      ad_storage:legacyAllowed ? 'granted' : 'denied',
      ad_user_data:legacyAllowed ? 'granted' : 'denied',
      ad_personalization:legacyAllowed ? 'granted' : 'denied'
    });
  } else {
    var saved = JSON.parse(raw || 'null');
    if (saved && saved.version === 1 && saved.expiresAt > Date.now()) {
      gtag('consent','update',{
        functionality_storage:'granted',
        security_storage:'granted',
        analytics_storage:saved.analytics ? 'granted' : 'denied',
        ad_storage:saved.advertising ? 'granted' : 'denied',
        ad_user_data:saved.advertising ? 'granted' : 'denied',
        ad_personalization:saved.advertising ? 'granted' : 'denied'
      });
    }
  }
} catch(e) {}
\`;

export const gtmScript = \`
if(/(^|\\\\.)digitaltech\\\\.digital$/.test(location.hostname)){(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','\${GTM_ID}');}
\`;
