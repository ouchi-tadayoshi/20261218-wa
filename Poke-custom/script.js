
// 【1】HTML要素の取得
const input = document.querySelector("#pokemon-name");
const button = document.querySelector("#search-button");
const nextButton = document.querySelector("#next-button");
const pokemon = document.querySelector("#pokemon");
const hint = document.querySelector("#hint");
const result = document.querySelector("#result");
const questionNumber = document.querySelector("#question-number");

// 【2】変数
let answerPokemon = null;
let answerNameJa = "";
let count = 0;

// 【3】ポケモンのタイプを日本語に変換
const typeNames = {
  normal: "ノーマル",
  fire: "ほのお",
  water: "みず",
  electric: "でんき",
  grass: "くさ",
  ice: "こおり",
  fighting: "かくとう",
  poison: "どく",
  ground: "じめん",
  flying: "ひこう",
  psychic: "エスパー",
  bug: "むし",
  rock: "いわ",
  ghost: "ゴースト",
  dragon: "ドラゴン",
  dark: "あく",
  steel: "はがね",
  fairy: "フェアリー"
};

// 【4】ランダムなポケモンを取得
async function getPokemon() {

  try {

    // ボタンを一時的に無効化
    button.disabled = true;
    nextButton.disabled = true;

    // 全国図鑑No.1〜1025からランダムに選択
    const randomId = Math.floor(Math.random() * 1025) + 1;

    // ポケモン情報を取得
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${randomId}/`
    );

    if (!response.ok) {
      throw new Error("データを取得できませんでした");
    }

    const data = await response.json();

    answerPokemon = data;

    // 日本語名を取得
    const speciesResponse = await fetch(data.species.url);

    if (!speciesResponse.ok) {
      throw new Error("日本語名を取得できませんでした");
    }

    const speciesData = await speciesResponse.json();

    const japaneseName = speciesData.names.find(
      name => name.language.name === "ja"
    );

    answerNameJa = japaneseName
      ? japaneseName.name
      : data.name;

    // 問題番号
    count++;
    questionNumber.textContent = `第${count}問`;

    // シルエット画像を表示
    const imageUrl =
      data.sprites.other?.["official-artwork"]?.front_default ||
      data.sprites.front_default;

    pokemon.innerHTML = `
      <img
        src="${imageUrl}"
        style="filter: brightness(0); width: 200px;"
        alt="ポケモンのシルエット"
      >
    `;

    // タイプを日本語に変換
    const types = data.types
      .map(type => typeNames[type.type.name])
      .join(" / ");

    // ヒント情報を表示
    hint.innerHTML = `
      <h3>ヒント</h3>
      <p>図鑑番号：${data.id}</p>
      <p>タイプ：${types}</p>
      <p>身長：${data.height / 10} m</p>
      <p>体重：${data.weight / 10} kg</p>
    `;

    // 入力欄と結果をリセット
    input.value = "";
    result.textContent = "";

    // ボタンを有効化
    button.disabled = false;
    nextButton.disabled = false;

  } catch (error) {

    result.textContent = error.message;
    nextButton.disabled = false;

  }
}

// 【5】回答ボタン
button.addEventListener("click", () => {

  const name = input.value.trim();

  if (!name) {
    result.textContent =
      "ポケモンの名前を入力してください";
    return;
  }

  if (!answerPokemon) return;

  // 日本語名で正解判定
  if (name === answerNameJa) {

    result.textContent = "正解！おめでとう！";

    // タイプを日本語に変換
    const types = answerPokemon.types
      .map(type => typeNames[type.type.name])
      .join(" / ");

    // カラー画像と基本情報を表示
    const imageUrl =
      answerPokemon.sprites.other?.["official-artwork"]?.front_default ||
      answerPokemon.sprites.front_default;

    pokemon.innerHTML = `
      <h2>${answerNameJa}</h2>

      <img
        src="${imageUrl}"
        style="width: 200px;"
        alt="${answerNameJa}"
      >

      <p>図鑑番号：${answerPokemon.id}</p>

      <p>タイプ：${types}</p>

      <p>身長：${answerPokemon.height / 10} m</p>

      <p>体重：${answerPokemon.weight / 10} kg</p>
    `;

    // 正解したら回答できないようにする
    button.disabled = true;

  } else {

    result.textContent =
      "不正解！もう一度挑戦してみよう！";

  }

});

// 【6】次の問題
nextButton.addEventListener("click", () => {

  getPokemon();

});

// 【7】最初の問題
getPokemon();
