interface DictateResponse {
  text: string;
  raw_transcript?: string;
  processing_time?: number;
}

export async function sendAudioToEnterpriseDictate(
  audioBlob: Blob,
  apiKey: string,
  apiUrl: string,
  options?: {
    context?: string;
    dictionary?: string;
    extraInstructions?: string;
    language?: string;
  }
): Promise<DictateResponse> {
  const formData = new FormData();
  
  // Convert blob to file
  const audioFile = new File([audioBlob], 'recording.webm', { type: audioBlob.type });
  formData.append('audio', audioFile);
  formData.append('source', 'smart');
  
  // Add optional parameters
  if (options?.context) {
    formData.append('context', options.context);
  }
  if (options?.dictionary) {
    formData.append('dictionary', options.dictionary);
  }
  if (options?.extraInstructions) {
    formData.append('extra_instructions', options.extraInstructions);
  }
  if (options?.language) {
    formData.append('language', options.language);
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'X-API-Key': apiKey,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error sending audio to enterprise dictate:', error);
    throw error;
  }
}