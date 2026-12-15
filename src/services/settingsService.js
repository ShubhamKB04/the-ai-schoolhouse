const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const parseResponse = async (response) => {
  let data;

  try {
    data = await response.json();
  } catch (error) {
    throw new Error("Unexpected server response");
  }

  if (!response.ok) {
    throw new Error(data?.message || "Something went wrong");
  }

  return data;
};

const getToken = () => localStorage.getItem("aiSchoolhouseToken");

export const getSettings = async () => {
  const response = await fetch(`${API_BASE_URL}/settings`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
  });

  return parseResponse(response);
};

export const updateSettings = async (partialSettings) => {
  const response = await fetch(`${API_BASE_URL}/settings`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(partialSettings),
  });

  return parseResponse(response);
};

export const resetSettings = async () => {
  const response = await fetch(`${API_BASE_URL}/settings/reset`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
  });

  return parseResponse(response);
};