<script setup lang="ts">
import { ref } from 'vue';
import { createPreview } from './html-css-js-playground.service';

const html = ref('<h1>Hello, world!</h1>\n<button id="demo">Click me</button>');
const css = ref('body {\n\tfont-family: system-ui;\n\tpadding: 2rem;\n}\nbutton {\n\tpadding: .5rem 1rem;\n}');
const javascript = ref("document.querySelector('#demo').addEventListener('click', event => {\n\tevent.target.textContent = 'Clicked!';\n});");
const preview = ref('');
const revision = ref(0);

function run() {
	preview.value = createPreview(html.value, css.value, javascript.value);
	revision.value++;
}
</script>

<template>
	<div>
		<c-card mb-3>
			<p>Run trusted snippets only. The preview has an isolated origin and blocks ordinary external resource loads. Scripts in the HTML panel are not executed; use the JavaScript panel. Long-running code may freeze the browser tab.</p>
			<c-input-text v-model:value="html" label="HTML" multiline rows="6" monospace raw-text mb-3 />
			<c-input-text v-model:value="css" label="CSS" multiline rows="6" monospace raw-text mb-3 />
			<c-input-text v-model:value="javascript" label="JavaScript" multiline rows="6" monospace raw-text mb-3 />
			<n-space>
				<c-button @click="run">Run preview</c-button>
				<c-button @click="preview = ''">Stop preview</c-button>
			</n-space>
		</c-card>
		<c-card title="Preview">
			<iframe v-if="preview" :key="revision" :srcdoc="preview" sandbox="allow-scripts" title="Code playground preview" style="width: 100%; min-height: 360px; border: 0; background: white;" />
			<p v-else>Click Run preview to execute the snippet.</p>
		</c-card>
	</div>
</template>
