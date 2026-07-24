import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

const formatTime = (dateStr) => {
  const date = dateStr ? new Date(dateStr) : new Date();
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const fetchAiInteractions = createAsyncThunk('ai/fetchAiInteractions', async () => {
  return await apiFetch('/aiInteractions');
});

export const addAiInteractionAsync = createAsyncThunk('ai/addAiInteractionAsync', async (payload) => {
  const newInteraction = {
    id: payload.id || `ai-${Date.now()}`,
    userId: payload.userId || 'u-1',
    projectId: payload.projectId || 'p-1',
    prompt: payload.prompt,
    response: payload.response,
    actionType: payload.actionType || 'chat',
    accepted: payload.accepted !== undefined ? payload.accepted : true,
    createdAt: new Date().toISOString()
  };
  return await apiFetch('/aiInteractions', {
    method: 'POST',
    body: JSON.stringify(newInteraction)
  });
});

const aiSlice = createSlice({
  name: 'ai',
  initialState: {
    promptHistory: [],
    chatMessages: [
      {
        sender: 'ai',
        text: 'Merhaba! Ben Glide Yapay Zeka Yardımcınız. Proje gidişatını analiz edebilir, haftalık ilerleme raporu hazırlayabilir veya projenize yeni görevler ekleyebilirim. Nasıl yardımcı olabilirim?',
        timestamp: formatTime(),
        isInitial: true
      }
    ],
    loading: false,
    error: null
  },
  reducers: {
    addLocalUserMessage: (state, action) => {
      state.chatMessages.push({
        sender: 'user',
        text: action.payload.text,
        timestamp: formatTime()
      });
    },
    startAiStreamMessage: (state) => {
      state.chatMessages.push({
        sender: 'ai',
        text: '',
        timestamp: formatTime()
      });
    },
    updateCurrentAiMessageChunk: (state, action) => {
      const lastMsg = state.chatMessages[state.chatMessages.length - 1];
      if (lastMsg && lastMsg.sender === 'ai') {
        lastMsg.text += action.payload;
      } else {
        state.chatMessages.push({
          sender: 'ai',
          text: action.payload,
          timestamp: formatTime()
        });
      }
    },
    updateCurrentAiMessageText: (state, action) => {
      const lastMsg = state.chatMessages[state.chatMessages.length - 1];
      if (lastMsg && lastMsg.sender === 'ai') {
        lastMsg.text = action.payload;
      }
    },
    
    clearChatHistory: (state) => {
      state.chatMessages = [
        {
          sender: 'ai',
          text: 'Merhaba! Ben Glide Yapay Zeka Yardımcınız. Proje gidişatını analiz edebilir, haftalık ilerleme raporu hazırlayabilir veya projenize yeni görevler ekleyebilirim. Nasıl yardımcı olabilirim?',
          timestamp: formatTime(),
          isInitial: true
        }
      ];
    },
    loadHistoryInteraction: (state, action) => {
      state.chatMessages = [
        {
          sender: 'user',
          text: action.payload.prompt,
          timestamp: formatTime()
        },
        {
          sender: 'ai',
          text: action.payload.response,
          timestamp: formatTime()
        }
      ];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAiInteractions.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAiInteractions.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload;
        if (data && data.length > 0) {
          
          const unique = [];
          const seen = new Set();
          for (const item of data) {
            if (item.prompt && !seen.has(item.prompt)) {
              seen.add(item.prompt);
              unique.push({ id: item.id, prompt: item.prompt, response: item.response });
            }
          }
          state.promptHistory = unique.slice(0, 8);

          state.chatMessages = [
            {
              sender: 'ai',
              text: 'Merhaba! Ben Glide Yapay Zeka Yardımcınız. Proje gidişatını analiz edebilir, haftalık ilerleme raporu hazırlayabilir veya projenize yeni görevler ekleyebilirim. Nasıl yardımcı olabilirim?',
              timestamp: formatTime(),
              isInitial: true
            }
          ];
        }
      })
      .addCase(fetchAiInteractions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(addAiInteractionAsync.fulfilled, (state, action) => {
        if (action.meta.arg?.isStreaming) {
          const lastMsg = state.chatMessages[state.chatMessages.length - 1];
          if (lastMsg && lastMsg.sender === 'ai') {
            lastMsg.timestamp = formatTime(action.payload.createdAt);
          }
        } else {
          state.chatMessages.push({
            sender: 'user',
            text: action.payload.prompt,
            timestamp: formatTime(action.payload.createdAt)
          });
          state.chatMessages.push({
            sender: 'ai',
            text: action.payload.response,
            timestamp: formatTime(action.payload.createdAt)
          });
        }
        
        const exists = state.promptHistory.some(item => item.prompt === action.payload.prompt);
        if (!exists) {
          state.promptHistory.unshift({
            id: action.payload.id,
            prompt: action.payload.prompt,
            response: action.payload.response
          });
          if (state.promptHistory.length > 8) {
            state.promptHistory.pop();
          }
        }
      });
  }
});

export const {
  addLocalUserMessage,
  startAiStreamMessage,
  updateCurrentAiMessageText,
  clearChatHistory,
  loadHistoryInteraction
} = aiSlice.actions;
export default aiSlice.reducer;
