import apiClient from "./apiClient";
import { API } from "../constants/api";

class WordService {
  async getWordsByPage(page) {
    return await apiClient.get(`${API.WORDS}?page=${page}`).then((res) => res.data);
  }

  async postWord(page, wordName, level) {
    return apiClient.post(`${API.WORDS}?page=${page}&wordName=${wordName}&level=${level}`);
  }

  async deleteWord(data) {
    return await apiClient.delete(`${API.WORDS}/${data}`);
  }
}

export default new WordService();
