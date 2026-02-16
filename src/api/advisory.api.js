import api from "./axios";

export const updateAdvisoryProfile = (payload) => {
  return api.post("/advisory/update_profile", payload);
};

export const getAdvisoryPlan = () => {
  return api.get("/advisory/plan");
};

export const getInstantAdvice = (payload) => {
  return api.post("/advisory/instant_advice", payload);
};

export const chatWithAdvisor = (message) => {
  return api.post("/advisory/chat", { message }, { timeout: 60000 });
};

export const checkTipIntegrity = ({
  messageContent = "",
  senderSource = "User Upload",
  file = null,
} = {}) => {
  const formData = new FormData();
  if (messageContent) formData.append("message_content", messageContent);
  formData.append("sender_source", senderSource);
  if (file) formData.append("file", file);

  return api.post("/fraud/check_tip", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60000,
  });
};
