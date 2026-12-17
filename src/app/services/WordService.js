import axios from "axios";

const getWordsByPage = "/api/v1/words";
const deleteWord = "/api/v1/words/";
const postWordLink = "/api/v1/words";

class WordService {
  async getWordsByPage(page) {
    return await axios
      .get(getWordsByPage + `?page=${page}`)
      .then((res) => res.data);
  }

  async postWord(page, wordName, level) {
    return axios.post(
      postWordLink + `?page=${page}&wordName=${wordName}&level=${level}`
    );
  }

  async deleteWord(data) {
    return await axios.delete(deleteWord + `/${data}`);
  }
}

export default new WordService();
