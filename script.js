class AutocompleteInput {
  text = "";
  input = null;

  constructor(input, fetchSuggestions, suggestion,delay=300) {
    this.input = input;
    this.fetchSuggestions = fetchSuggestions;
    this.suggestion = suggestion;
    this.delay = delay;

    this.debounceTimer = null;

    this.input.addEventListener("input", this.handleInput);
    this.input.addEventListener("keydown", this.handleKeyDown);
    this.handleOutsideClick = this.handleOutsideClick.bind(this);
    document.addEventListener("click", this.handleOutsideClick)
  }

  handleOutsideClick = (event) =>{
    const clickInsideInput = this.input.contains(event.target);
    const clickInsdeSuggestion = this.suggestion.container.contains(event.target);

    if(!clickInsdeSuggestion && !clickInsideInput){
        this.suggestion.clear();
    }

  }

  handleInput = (event) => {
    const query = this.input.value.trim();

    if (!query) {
      this.suggestion.clear();
      return;
    }

    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(()=>{
        this.loadSuggestions(query)
    }, this.delay)

  };

  async loadSuggestions(query){
    try{
        const results = await this.fetchSuggestions(query);
        this.suggestion.renderList(results);
    }
    catch(err){
        console.log("Autocomplete error:", err);
    }
  }

  handleKeyDown = (event) => {
    const { key } = event;

    if( key === 'Escape'){
        this.suggestion.clear();
        return;
    }

    if (!this.suggestion.options.length) return;

    switch (key) {
      case "ArrowDown":
        event.preventDefault();
        this.suggestion.highlight(
          (this.suggestion.activeIndex + 1) % this.suggestion.options.length
        );
        break;
      case "ArrowUp":
        event.preventDefault();
        this.suggestion.highlight(
          (this.suggestion.activeIndex - 1 + this.suggestion.options.length) %
            this.suggestion.options.length
        );
        break;
      case "Enter":
        event.preventDefault();
        this.suggestion.selectActive();
        break;
    }
  };

  selectOption = (value) => {
    this.input.value = value;
    this.suggestion.clear();
  };

   destroy() {
    document.removeEventListener("click", this.handleOutsideClick);
  }
}

class Suggestions {
  suggestions = null;
  ul = null;
  constructor(container) {
    this.container = container;
    this.onSelect = () => {};
    this.ul = document.createElement("ul");
    this.activeIndex = -1;
    this.options = [];
    this.container.appendChild(this.ul);
  }

  renderList(options = []) {
    this.ul.innerHTML = "";
    this.activeIndex = -1;
    this.options = options;
    this.ul.innerHTML = "";

    options.forEach((option) => {
      const li = document.createElement("li");
      li.textContent = option;
      li.addEventListener("click", () => {
        this.onSelect(option);
      });
      this.ul.appendChild(li);
    });
  }

  highlight(index) {
    const items = this.ul.children;
    [...items].forEach((li) => li.classList.remove("active"));

    if (index >= 0 && index < items.length) {
      items[index].classList.add("active");
      this.activeIndex = index;
    }
  }

  selectActive() {
    if (this.activeIndex >= 0) {
      this.onSelect(this.options[this.activeIndex]);
    }
  }

  clear() {
    this.ul.innerHTML = "";
    this.options = [];
    this.activeIndex = -1;
  }
}

const fetchQuery = async(query)=>{
    console.log(query)
    const res = await fetch(`
https://www.google.com/complete/search?q=${query}&cp=2&client=firefox`)

const options = await res.json();
return options[1];

}

document.querySelectorAll(".autocomplete").forEach(wrapper =>{
const inputEl = wrapper.querySelector('[data-component="InputAutocomplete"]');

const suggestionsEl = wrapper.querySelector('[data-component="suggestions"]');

const suggestions = new Suggestions(suggestionsEl);

const autocomplete = new AutocompleteInput(inputEl, fetchQuery, suggestions);

suggestions.onSelect = autocomplete.selectOption;
})


