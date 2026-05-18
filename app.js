/* ================= DOM ================= */

const source = document.getElementById("source");
const target = document.getElementById("target");

const resetBtn =
    document.getElementById("reset");

const result =
    document.getElementById("result");

const layoutToggle =
    document.getElementById("layoutToggle");

const editorGrid =
    document.querySelector(".editor-grid");

/* ================= MODAL ================= */

const modal =
    document.getElementById("confirmModal");

const cancelDelete =
    document.getElementById("cancelDelete");

const confirmDelete =
    document.getElementById("confirmDelete");

/* ================= SAVE ================= */

source.value =
    localStorage.getItem("sourceText") || "";

target.value =
    localStorage.getItem("targetText") || "";

source.addEventListener("input", () => {

    localStorage.setItem(
        "sourceText",
        source.value
    );

    runCompare();
});

target.addEventListener("input", () => {

    localStorage.setItem(
        "targetText",
        target.value
    );

    runCompare();
});

/* ================= LAYOUT ================= */

layoutToggle.onclick = () => {

    const isSingle =
        editorGrid.classList.toggle("single");

    layoutToggle.innerHTML =
        isSingle ? "📊" : "📐";
};

/* ================= UTIL ================= */

function escapeHtml(text){

    return (text || "")
        .replaceAll("&","&amp;")
        .replaceAll("<","&lt;")
        .replaceAll(">","&gt;");
}

/* ================= NORMALIZE ================= */

function normalizeText(text){

    return (text || "")

        .replace(/\r/g,"")
        .replace(/\n/g,"")
        .replace(/\t/g,"")
        .replace(/　/g,"")
        .replace(/ /g,"")
        .normalize("NFC");
}

function safeRender(text){

    return escapeHtml(text || "")

        .replace(/\r/g,"")
        .replace(/\n/g,"")
        .replace(/\t/g,"");
}

/* ================= SWAP ================= */

function isSwapPair(a1,a2,b1,b2){

    return (
        a1 === b2 &&
        a2 === b1
    );
}

/* ================= DIFF ================= */

function diff(a,b){

    const result = [];

    let i = 0;
    let j = 0;

    const MAX_LOOKAHEAD = 25;

    function resync(i,j){

        for(let k=1;k<MAX_LOOKAHEAD;k++){

            if(a[i + k] === b[j]){

                return {
                    type:"missing",
                    step:k
                };
            }

            if(a[i] === b[j + k]){

                return {
                    type:"extra",
                    step:k
                };
            }
        }

        return null;
    }

    while(
        i < a.length &&
        j < b.length
    ){

        /* SAME */

        if(a[i] === b[j]){

            result.push({
                type:"same",
                char:a[i]
            });

            i++;
            j++;

            continue;
        }

        /* IGNORE SWAP */

        if(
            i + 1 < a.length &&
            j + 1 < b.length &&
            isSwapPair(
                a[i],
                a[i + 1],
                b[j],
                b[j + 1]
            )
        ){

            result.push({
                type:"same",
                char:a[i]
            });

            result.push({
                type:"same",
                char:a[i + 1]
            });

            i += 2;
            j += 2;

            continue;
        }

        /* RESYNC */

        const fix = resync(i,j);

        if(fix){

            if(fix.type === "missing"){

                for(
                    let k=0;
                    k<fix.step;
                    k++
                ){

                    result.push({
                        type:"missing",
                        char:a[i + k]
                    });
                }

                i += fix.step;

                continue;
            }

            if(fix.type === "extra"){

                for(
                    let k=0;
                    k<fix.step;
                    k++
                ){

                    result.push({
                        type:"extra",
                        char:b[j + k]
                    });
                }

                j += fix.step;

                continue;
            }
        }

        /* REPLACE */

        result.push({
            type:"replace",
            from:a[i],
            to:b[j]
        });

        i++;
        j++;
    }

    while(j < b.length){

        result.push({
            type:"extra",
            char:b[j]
        });

        j++;
    }

    while(i < a.length){

        result.push({
            type:"missing",
            char:a[i]
        });

        i++;
    }

    return result;
}

/* ================= COMPARE ================= */

function runCompare(){

    const original =
        normalizeText(source.value);

    const test =
        normalizeText(target.value);

    const diffs =
        diff(original,test);

    let html = "";

    diffs.forEach(d => {

        /* SAME */

        if(d.type === "same"){

            html += safeRender(d.char);
        }

        /* EXTRA */

        if(d.type === "extra"){

            html +=
                `<span class="error-char">` +
                `${safeRender(d.char)}` +
                `</span>`;
        }

        /* MISSING */

        if(d.type === "missing"){

            html +=
                `<span class="missing-char"></span>`;
        }

        /* REPLACE */

        if(d.type === "replace"){

            html +=
                `<span class="error-char">` +
                `${safeRender(d.to)}` +
                `</span>`;
        }
    });

    result.innerHTML = html;
}

/* ================= RESET ================= */

resetBtn.onclick = () => {
    modal.classList.remove("hidden");
};

cancelDelete.onclick = () => {
    modal.classList.add("hidden");
};

confirmDelete.onclick = () => {

    source.value = "";
    target.value = "";

    result.innerHTML = "";

    localStorage.clear();

    modal.classList.add("hidden");
};

modal.onclick = (e) => {

    if(e.target === modal){

        modal.classList.add("hidden");
    }
};

/* ================= THEME ================= */

const themeToggle =
    document.getElementById("themeToggle");

const themeToggleSticky =
    document.getElementById("themeToggleSticky");

const savedTheme =
    localStorage.getItem("theme") || "dark";

document.body.classList.toggle(
    "dark",
    savedTheme === "dark"
);

updateThemeIcon();

function toggleTheme(){

    document.body.classList.toggle("dark");

    const isDark =
        document.body.classList.contains("dark");

    localStorage.setItem(
        "theme",
        isDark ? "dark" : "light"
    );

    updateThemeIcon();
}

function updateThemeIcon(){

    const isDark =
        document.body.classList.contains("dark");

    const icon =
        isDark ? "☀️" : "🌙";

    themeToggle.innerHTML = icon;

    if(themeToggleSticky){

        themeToggleSticky.innerHTML = icon;
    }
}

themeToggle.onclick = toggleTheme;

if(themeToggleSticky){

    themeToggleSticky.onclick =
        toggleTheme;
}

/* ================= INIT ================= */

runCompare();