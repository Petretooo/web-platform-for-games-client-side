import React, { useEffect, useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useHistory } from "react-router-dom";
import WordService from "../../services/WordService";
import "bootstrap/dist/css/bootstrap.css";
import "bootstrap/dist/css/bootstrap.min.css";

import "../../css/wordPage.css";

const WordComponent = () => {
  const [words, setWords] = useState([]);
  const [wordName, setWordName] = useState("");
  const [level, setLevel] = useState("");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const history = useHistory();

  useEffect(() => {
    WordService.getWordsByPage(page).then(({ words, pageCount }) => {
      setWords(words);
      setPageCount(pageCount);
    });
  }, []);

  useEffect(() => {
    WordService.getWordsByPage(page).then(({ words, pageCount }) => {
      setWords(words);
      setPageCount(pageCount);
    });
  }, [page]);

  const remove = (wordName) => {
    WordService.deleteWord(wordName);
    setWords([...words].filter((nextWord) => nextWord.wordName !== wordName));
    renderPages();
  };

  const createWord = () => {
    setPage(1);
    WordService.postWord(page, wordName, level);
  };

  const changePage = (e) => {
    Array.from(document.getElementsByClassName("activePageButton")).forEach(
      (element) => element.classList.remove("activePageButton")
    );

    e.target.classList.add("activePageButton");

    renderPages();
    setPage(e.target.value);
    history.push({
      pathname: "/words",
      search: "?page=" + e.target.value,
    });
  };

  const renderPages = () => {
    const pages = [];
    for (let i = 1; i <= pageCount; i++) {
      pages.push(
        <li className="page-item">
          <button
            className="page-link"
            value={i}
            onClick={(e) => changePage(e)}
            type="button"
          >
            {i}
          </button>
        </li>
      );
    }

    return pages;
  };

  return (
    <div className="text-center" data-gr-c-s-loaded="true">
      <AppNavbar />
      <form method="get" onSubmit={() => createWord()}>
        <input value={page} type="hidden" id="pageInput" name="page" />
        <label for="wordnameImput">
          Enter word:
          <input
            value={wordName}
            onChange={(event) => setWordName(event.target.value)}
            type="text"
            className="wordNameInput"
            id="wordNameInput"
            name="wordName"
          />
        </label>
        <label for="levelImput">
          Level of Difficulty:
          <input
            value={level}
            onChange={(event) => setLevel(event.target.value)}
            type="text"
            className="levelInput"
            id="levelInput"
            name="level"
          />
        </label>
        <button id="addWord" className="btn btn-lg btn-secondary" type="submit">
          Add Word
        </button>
      </form>
      <div className="row justify-content-center">
        <div className="col-auto">
          <table className="table table-striped table-hover">
            <thead className="thead-light">
              <tr>
                <th>Word</th>
                <th>Level</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {words &&
                words.map((word) => (
                  <tr key={word.wordId}>
                    <td>{word.wordName}</td>
                    <td>{word.levelDifficulty}</td>
                    <td>
                      <button
                        className="deleteWordButton"
                        onClick={() => remove(word.wordName)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          <ul className="pagination pagination-lg">{renderPages()}</ul>
        </div>
      </div>
    </div>
  );
};

export default WordComponent;
