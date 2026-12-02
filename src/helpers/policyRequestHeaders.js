const { isCanonicalAppVersion } = require("./appVersion");

const POLICY_CAPABILITY_VERSION = "1";
// Features this build can actually run. The server gates Orukeet on this token,
// not on the version alone, so an older build that passes the version gate is
// never handed a route it would silently reroute.
const CLIENT_CAPABILITIES =
  "orukeet,orukeet-pipeline-v2,orukeet-language-routing,enterprise-audio-v1,private-workspace-placement";

function withPolicyRequestHeaders(headers, appVersion) {
  if (!isCanonicalAppVersion(appVersion)) {
    throw new Error("Policy requests require a canonical app version");
  }
  return {
    ...headers,
    "x-freewhispr-policy-version": POLICY_CAPABILITY_VERSION,
    "x-freewhispr-version": appVersion,
    "x-freewhispr-capabilities": CLIENT_CAPABILITIES,
  };
}

module.exports = { CLIENT_CAPABILITIES, POLICY_CAPABILITY_VERSION, withPolicyRequestHeaders };
