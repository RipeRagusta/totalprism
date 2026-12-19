var sortAlphabetically = (a, b) => 
{
    const nameA = a.name.toLowerCase();
    const nameB = b.name.toLowerCase();

    if(nameA < nameB) 
    {
        return -1;
    }
    if(nameA > nameB) 
    {
        return 1;
    }

    return 0;
};

function initalize()
{
    if(checkStorage())
    {
        if(localStorage.getItem("title") !== null)
        {
            document.getElementById("title").value = localStorage.getItem("title");
        }
        
        if(localStorage.getItem("notearea") !== null)
        {
            document.getElementById("notearea").value = localStorage.getItem("notearea");
        }
    }

    resizeAllTextareas();
    
  	document.addEventListener("input", handleTextareaResize);
  	window.addEventListener("resize", handleTextareaResize);

    document.getElementById("importfile").addEventListener("change", function() 
    {
        let file = this.files[0];

        if (file) 
        {
            let reader = new FileReader();
            
            reader.onload = function(event)
            {
                let saveData = JSON.parse(event.target.result);

                if(saveData.title !== undefined)
                {
                    document.getElementById("title").value = saveData.title;
                }

                if(saveData.note !== undefined)
                {
                    document.getElementById("notearea").value = saveData.note;
                }

                resizeAllTextareas();
                saveTextareaText();
            }

            reader.onerror = function(event) 
            {
                console.error("Error reading save data");
            }

            reader.readAsText(file);
        }
    });

    createThemeCommands();
    let currentTheme = null;

    if(checkStorage() == true)
    {
        if((localStorage.getItem("userThemePreference")) !== null)
        {
            currentTheme = localStorage.getItem("userThemePreference");
        }
    }

    changeThemeFromName(currentTheme);
}

function saveTextareaText()
{
    if(checkStorage() === true)
    {
        localStorage.setItem("title", document.getElementById("title").value);
        localStorage.setItem("notearea", document.getElementById("notearea").value);
    }
}

function handleTextareaResize()
{
	if(event.type === "resize") 
	{
    	resizeAllTextareas();
  	} 
  	else if(event.target.matches("textarea")) 
  	{
    	resizeTextarea(event.target);
  	}

    saveTextareaText();
}

function resizeTextarea(textarea) 
{
    const pageScroll = window.scrollY;
    const boxScroll = textarea.scrollTop;
    textarea.style.height = "auto";
    textarea.style.height = textarea.scrollHeight + "px";
    textarea.scrollTop = boxScroll;
    window.scrollTo(0, pageScroll);
}

function resizeAllTextareas() 
{
	document.querySelectorAll("textarea").forEach(resizeTextarea);
}


function exportNote()
{
    let data;

    data = 
    {
        title: document.getElementById("title").value ?? "",
        note: document.getElementById("notearea").value ?? "", 
    }
    
    let jsonData = JSON.stringify(data);
    let filename = "note.json";
    let blob = new Blob([jsonData], { type: 'application/json' });
    let url = URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function importNote(argument) 
{
    let fileInput = document.getElementById("importfile");
    fileInput.click();
}

function checkStorage()
{
    var test = "test";

    try 
    {
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } 
    catch(e)
    {
        return false;
    }
}