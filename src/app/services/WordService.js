import apiClient from "./apiClient";
import { API } from "../constants/api";

class WordService {
  getWordsByPage(page) {
    return apiClient.get(`${API.WORDS}?page=${page}`).then(({ data }) => data);
  }

  createWord(wordName, level) {
    return apiClient.post(API.WORDS, { wordName, level });
  }

  deleteWord(wordName) {
    return apiClient.delete(`${API.WORDS}/${wordName}`);
  }
}

export default new WordService();
