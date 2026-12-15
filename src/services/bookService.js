const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function uploadBook(file, title, token, onProgress) {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("textbook", file);

    if (title && title.trim()) {
      formData.append("title", title.trim());
    }

    const xhr = new XMLHttpRequest();

    xhr.open("POST", `${API_BASE_URL}/books/upload`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      let data;

      try {
        data = JSON.parse(xhr.responseText);
      } catch (error) {
        reject(new Error("Unexpected server response"));
        return;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
      } else {
        reject(new Error(data?.message || "Upload failed"));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error. Please check your connection."));
    };

    xhr.onabort = () => {
      reject(new Error("Upload was cancelled."));
    };

    xhr.send(formData);
  });
}


const parseJsonSafely = async (response) => {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
};

export async function getBookById(bookId, token) {
  const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Unable to load this textbook.");
  }

  return data;
}

export async function generateStudyMaterial(bookId, token) {
  const response = await fetch(
    `${API_BASE_URL}/books/${bookId}/generate-study-material`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Unable to generate study material.");
  }

  return data;
}