import { useRef, useState } from "react";
import Navbar from "../../dashboard/components/Navbar";
import Footer from "../../dashboard/components/Footer";
import PageLoader from "../../common/PageLoader";
import {
  chatWithAdvisor,
  checkTipIntegrity,
  getAdvisoryPlan,
  getInstantAdvice,
  updateAdvisoryProfile,
} from "../../../api/advisory.api";
import "./advisory.css";

const defaultProfile = {
  age: "",
  annual_income: "",
  monthly_savings: "",
  risk_appetite: "MODERATE",
  financial_goal: "",
  time_horizon_years: "",
};

const defaultInstant = {
  age: "",
  annual_income: "",
  monthly_savings: "",
  financial_goal: "",
  time_horizon_years: "",
  question: "",
};

const formatInr = (value) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "N/A";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numeric);
};

export default function Advisory() {
  const [profileForm, setProfileForm] = useState(defaultProfile);
  const [instantForm, setInstantForm] = useState(defaultInstant);
  const [chatMessage, setChatMessage] = useState("");
  const [showAttachBox, setShowAttachBox] = useState(false);
  const senderSource = "User Upload";
  const [attachedFile, setAttachedFile] = useState(null);

  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);

  const [plan, setPlan] = useState(null);
  const [instantResult, setInstantResult] = useState(null);
  const [chatHistory, setChatHistory] = useState([
    {
      role: "assistant",
      text: "Ask anything about investing, SIP, stocks, risk, or taxes.",
    },
  ]);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);

  const clearFeedback = () => {
    setError("");
    setStatus("");
  };

  const normalizeError = (value) => {
    if (!value) return "";
    if (typeof value === "string") return value.trim();
    if (Array.isArray(value)) {
      return value
        .map((item) => normalizeError(item))
        .filter(Boolean)
        .join("; ");
    }
    if (typeof value === "object") {
      if (value.detail) return normalizeError(value.detail);
      if (value.message) return normalizeError(value.message);
      if (value.error) return normalizeError(value.error);
      if (value.msg) return normalizeError(value.msg);
      const serialized = JSON.stringify(value);
      return serialized === "{}" ? "" : serialized;
    }
    return String(value);
  };

  const getApiErrorMessage = (err, fallback) => {
    const responseMessage = normalizeError(err?.response?.data);
    if (responseMessage) return responseMessage;
    const directMessage = normalizeError(err?.message);
    if (directMessage) return directMessage;
    return fallback;
  };

  const hasRequiredProfileFields = (form) => {
    return (
      form?.age !== "" &&
      form?.annual_income !== "" &&
      form?.monthly_savings !== "" &&
      form?.financial_goal?.trim() &&
      form?.time_horizon_years !== ""
    );
  };

  const toProfilePayload = (form, riskAppetite = defaultProfile.risk_appetite) => {
    return {
      age: Number(form.age),
      annual_income: Number(form.annual_income),
      monthly_savings: Number(form.monthly_savings),
      risk_appetite: riskAppetite,
      financial_goal: form.financial_goal,
      time_horizon_years: Number(form.time_horizon_years),
    };
  };

  const getProfilePayloadFromAnyForm = () => {
    if (hasRequiredProfileFields(profileForm)) {
      return toProfilePayload(profileForm, profileForm.risk_appetite);
    }
    if (hasRequiredProfileFields(instantForm)) {
      return toProfilePayload(
        instantForm,
        profileForm.risk_appetite || defaultProfile.risk_appetite
      );
    }
    return null;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      await updateAdvisoryProfile(
        toProfilePayload(profileForm, profileForm.risk_appetite)
      );
      setStatus("Profile updated. You can now generate a plan.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to update profile."));
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePlan = async () => {
    clearFeedback();
    setLoading(true);
    try {
      const profilePayload = getProfilePayloadFromAnyForm();
      if (!profilePayload) {
        setError(
          "Fill Profile Setup or Instant Advice fields first, then generate plan."
        );
        return;
      }
      await updateAdvisoryProfile(profilePayload);
      const res = await getAdvisoryPlan();
      setPlan(res.data);
      setStatus("Investment plan generated.");
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Please update your profile first using /update_profile"
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInstantAdvice = async (e) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      const res = await getInstantAdvice({
        age: Number(instantForm.age),
        annual_income: Number(instantForm.annual_income),
        monthly_savings: Number(instantForm.monthly_savings),
        financial_goal: instantForm.financial_goal,
        time_horizon_years: Number(instantForm.time_horizon_years),
        question: instantForm.question,
      });
      setInstantResult(res.data);
      try {
        await updateAdvisoryProfile(
          toProfilePayload(
            instantForm,
            profileForm.risk_appetite || defaultProfile.risk_appetite
          )
        );
        const planRes = await getAdvisoryPlan();
        setPlan(planRes.data);
        setStatus("Instant advice and investment plan generated.");
      } catch (planErr) {
        setStatus("Instant advice generated.");
        setError(
          getApiErrorMessage(
            planErr,
            "Instant advice generated, but unable to generate investment plan."
          )
        );
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to generate advice."));
    } finally {
      setLoading(false);
    }
  };

  const handleAdvisorChat = async (e) => {
    e.preventDefault();
    clearFeedback();
    const userText = chatMessage.trim();
    if (!userText && !attachedFile) return;
    setChatMessage("");
    setChatLoading(true);
    const userBubble =
      userText ||
      `Attachment shared: ${attachedFile?.name || "uploaded file"} (please analyze)`;
    setChatHistory((prev) => [...prev, { role: "user", text: userBubble }]);
    try {
      if (attachedFile) {
        const fraudRes = await checkTipIntegrity({
          messageContent: userText,
          senderSource,
          file: attachedFile,
        });
        const analysis = fraudRes?.data?.analysis || {};
        const fraudSummary =
          `Tip Safety Check\n` +
          `Verdict: ${analysis?.verdict || "UNKNOWN"}\n` +
          `Risk Score: ${analysis?.risk_score ?? "N/A"}\n` +
          `Reason: ${analysis?.reason || "No reason returned."}`;
        setChatHistory((prev) => [
          ...prev,
          { role: "assistant", text: fraudSummary },
        ]);
      }

      const res = await chatWithAdvisor(userText);
      const assistantText =
        res?.data?.response || "I could not generate a response right now.";
      setChatHistory((prev) => [
        ...prev,
        { role: "assistant", text: assistantText },
      ]);
      setStatus("Advisor reply received.");
    } catch (err) {
      const message = getApiErrorMessage(err, "Unable to reach advisor.");
      setError(message);
      setChatHistory((prev) => [...prev, { role: "assistant", text: message }]);
    } finally {
      setAttachedFile(null);
      setShowAttachBox(false);
      setChatLoading(false);
    }
  };

  const onSelectAttachment = (event) => {
    const file = event.target.files?.[0] || null;
    setAttachedFile(file);
    event.target.value = "";
  };

  return (
    <div className="advisory-layout">
      <Navbar />
      <div className="advisory-content">
        <h1 className="advisory-title">AI Advisory</h1>
        {status ? <p className="advisory-status">{status}</p> : null}
        {error ? <p className="advisory-error">{error}</p> : null}
        {loading ? <PageLoader inline text="Loading advisory..." /> : null}

        <div className="advisory-grid">
          <section className="advisory-card advisory-card-full">
            <h2>Advisor Chat</h2>
            <div className="chat-window">
              {chatHistory.map((item, index) => (
                <div
                  key={`${item.role}-${index}`}
                  className={`chat-bubble chat-${item.role}`}
                >
                  {item.text}
                </div>
              ))}
              {chatLoading ? (
                <div className="chat-bubble chat-assistant">Thinking...</div>
              ) : null}
            </div>
            <form className="advisory-form" onSubmit={handleAdvisorChat}>
              <div className="chat-composer-shell">
                <textarea
                  className="chat-composer-input"
                  placeholder="Ask for follow-up changes"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  rows={3}
                />

                {attachedFile ? (
                  <div className="attached-file-chip">
                    <span>{attachedFile.name}</span>
                    <button
                      type="button"
                      onClick={() => setAttachedFile(null)}
                      aria-label="Remove attachment"
                    >
                      x
                    </button>
                  </div>
                ) : null}

                <div className="chat-composer-toolbar">
                  <div className="chat-toolbar-left">
                    <div className="attach-control">
                      <button
                        type="button"
                        className="attach-toggle-btn"
                        onClick={() => setShowAttachBox((prev) => !prev)}
                        aria-label="Open attachment options"
                      >
                        +
                      </button>

                      {showAttachBox ? (
                        <div className="attach-popover">
                          <button
                            type="button"
                            className="attach-popover-item"
                            onClick={() => imageInputRef.current?.click()}
                          >
                            Add photos & File
                          </button>
                          <input
                            ref={imageInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden-file-input"
                            onChange={onSelectAttachment}
                          />
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept=".txt,.csv,.json,.md,image/*"
                            className="hidden-file-input"
                            onChange={onSelectAttachment}
                          />
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="chat-send-btn"
                    disabled={chatLoading || (!chatMessage.trim() && !attachedFile)}
                    title="Send"
                  >
                    ↑
                  </button>
                </div>
              </div>
            </form>
          </section>

          <section className="advisory-card">
            <h2>Profile Setup</h2>
            <form className="advisory-form" onSubmit={handleProfileSubmit}>
              <input
                type="number"
                placeholder="Age"
                value={profileForm.age}
                min="18"
                onChange={(e) =>
                  setProfileForm({ ...profileForm, age: e.target.value })
                }
                required
              />
              <input
                type="number"
                placeholder="Annual Income"
                value={profileForm.annual_income}
                min="0"
                step="0.01"
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    annual_income: e.target.value,
                  })
                }
                required
              />
              <input
                type="number"
                placeholder="Monthly Savings"
                value={profileForm.monthly_savings}
                min="0"
                step="0.01"
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    monthly_savings: e.target.value,
                  })
                }
                required
              />
              <select
                value={profileForm.risk_appetite}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    risk_appetite: e.target.value,
                  })
                }
                required
              >
                <option value="CONSERVATIVE">Conservative</option>
                <option value="MODERATE">Moderate</option>
                <option value="AGGRESSIVE">Aggressive</option>
              </select>
              <input
                type="text"
                placeholder="Financial Goal"
                value={profileForm.financial_goal}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    financial_goal: e.target.value,
                  })
                }
                required
              />
              <input
                type="number"
                placeholder="Time Horizon (Years)"
                value={profileForm.time_horizon_years}
                min="1"
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    time_horizon_years: e.target.value,
                  })
                }
                required
              />
              <button type="submit" disabled={loading}>
                Save Profile
              </button>
            </form>
            <button
              type="button"
              className="advisory-secondary-btn"
              disabled={loading}
              onClick={handleGeneratePlan}
            >
              Generate Investment Plan
            </button>
          </section>

          <section className="advisory-card">
            <h2>Instant Advice</h2>
            <form className="advisory-form" onSubmit={handleInstantAdvice}>
              <input
                type="number"
                placeholder="Age"
                value={instantForm.age}
                min="18"
                onChange={(e) =>
                  setInstantForm({ ...instantForm, age: e.target.value })
                }
                required
              />
              <input
                type="number"
                placeholder="Annual Income"
                value={instantForm.annual_income}
                min="0"
                step="0.01"
                onChange={(e) =>
                  setInstantForm({
                    ...instantForm,
                    annual_income: e.target.value,
                  })
                }
                required
              />
              <input
                type="number"
                placeholder="Monthly Savings"
                value={instantForm.monthly_savings}
                min="0"
                step="0.01"
                onChange={(e) =>
                  setInstantForm({
                    ...instantForm,
                    monthly_savings: e.target.value,
                  })
                }
                required
              />
              <input
                type="text"
                placeholder="Financial Goal"
                value={instantForm.financial_goal}
                onChange={(e) =>
                  setInstantForm({
                    ...instantForm,
                    financial_goal: e.target.value,
                  })
                }
                required
              />
              <input
                type="number"
                placeholder="Time Horizon (Years)"
                value={instantForm.time_horizon_years}
                min="1"
                onChange={(e) =>
                  setInstantForm({
                    ...instantForm,
                    time_horizon_years: e.target.value,
                  })
                }
                required
              />
              <textarea
                placeholder="Ask your question..."
                value={instantForm.question}
                onChange={(e) =>
                  setInstantForm({
                    ...instantForm,
                    question: e.target.value,
                  })
                }
                rows={4}
                required
              />
              <button type="submit" disabled={loading}>
                Get Instant Advice
              </button>
            </form>
          </section>
        </div>

        {plan ? (
          <section className="advisory-output">
            <h3>Recommended Investment Plan</h3>
            {plan?.advisory_explanation ? (
              <p className="advisory-output-text">{plan.advisory_explanation}</p>
            ) : null}

            <div className="advisory-output-grid">
              <div className="advisory-output-card">
                <h4>User Snapshot</h4>
                <ul>
                  <li>Age: {plan?.user_profile?.age ?? "N/A"}</li>
                  <li>Goal: {plan?.user_profile?.goal ?? "N/A"}</li>
                  <li>
                    Annual Income: {formatInr(plan?.user_profile?.annual_income)}
                  </li>
                  <li>
                    Monthly Investment: {formatInr(plan?.user_profile?.monthly_savings)}
                  </li>
                  <li>
                    Time Horizon: {plan?.user_profile?.time_horizon_years ?? "N/A"} years
                  </li>
                  <li>
                    Savings Rate: {plan?.user_profile?.savings_rate_percent ?? "N/A"}%
                  </li>
                </ul>
              </div>

              <div className="advisory-output-card">
                <h4>Risk Analysis</h4>
                <p>
                  <strong>Category:</strong>{" "}
                  {plan?.ai_analysis?.risk_category || "N/A"}
                </p>
                <p>{plan?.ai_analysis?.description || "No analysis available."}</p>
              </div>

              <div className="advisory-output-card">
                <h4>Where To Invest (Monthly)</h4>
                <ul>
                  {Object.entries(plan?.allocation_with_amounts || {}).map(
                    ([asset, detail]) => (
                      <li key={asset}>
                        {asset}: {detail?.weight || "N/A"} ({formatInr(detail?.monthly_amount)})
                      </li>
                    )
                  )}
                </ul>
                {plan?.recommended_portfolio?.Strategy ? (
                  <p className="advisory-muted">
                    Strategy: {plan.recommended_portfolio.Strategy}
                  </p>
                ) : null}
              </div>

              <div className="advisory-output-card">
                <h4>Suggested Stocks / ETFs</h4>
                <ul>
                  {(plan?.stock_recommendations || []).map((item, index) => (
                    <li key={`${item?.name || "stock"}-${index}`}>
                      <strong>{item?.name || "N/A"}</strong>
                      <span> ({item?.type || "Instrument"})</span>
                      <br />
                      <span>Allocation: {item?.allocation_hint || "N/A"}</span>
                      <br />
                      <span>Why: {item?.why || "N/A"}</span>
                      <br />
                      <span>
                        Expected Annual Range:{" "}
                        {item?.expected_return_range_annual || "N/A"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="advisory-output-card">
                <h4>Wealth Projection</h4>
                <ul>
                  <li>Years: {plan?.wealth_projection?.years ?? "N/A"}</li>
                  <li>
                    Worst Case:{" "}
                    {formatInr(plan?.wealth_projection?.worst_case_scenario)}
                  </li>
                  <li>
                    Likely Case: {formatInr(plan?.wealth_projection?.likely_scenario)}
                  </li>
                  <li>
                    Best Case: {formatInr(plan?.wealth_projection?.best_case_scenario)}
                  </li>
                </ul>
                <p className="advisory-muted">
                  {plan?.wealth_projection?.insight || "No projection insight."}
                </p>
              </div>

              <div className="advisory-output-card">
                <h4>Action Plan</h4>
                <ol>
                  {(plan?.action_plan || []).map((step, idx) => (
                    <li key={`step-${idx}`}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        ) : null}

        {instantResult ? (
          <section className="advisory-output">
            <h3>Instant Advice Result</h3>
            {instantResult?.ai_advice ? (
              <p className="advisory-output-text">{instantResult.ai_advice}</p>
            ) : (
              <pre>{JSON.stringify(instantResult, null, 2)}</pre>
            )}
          </section>
        ) : null}

      </div>
      <Footer />
    </div>
  );
}
