<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { layoutSprites, spriteCss } from './css-sprite-generator.service';

const files = ref<File[]>([]);
const gap = ref<number | null>(2);
const maxWidth = ref<number | null>(1024);
const busy = ref(false);
const error = ref('');
const preview = ref('');
const css = ref('');
const dimensions = ref('');

function clearOutput() {
	if (preview.value) {
		URL.revokeObjectURL(preview.value);
	}
	preview.value = '';
	css.value = '';
	dimensions.value = '';
}

onBeforeUnmount(clearOutput);

function selectFiles(event: Event) {
	files.value = Array.from((event.target as HTMLInputElement).files ?? []);
	clearOutput();
	error.value = '';
}

async function generate() {
	busy.value = true;
	error.value = '';
	clearOutput();
	const images: ImageBitmap[] = [];
	try {
		const selected = [...files.value];
		if (selected.length > 100) {
			throw new Error('Select at most 100 images.');
		}
		for (const file of selected) {
			images.push(await createImageBitmap(file));
		}
		const layout = layoutSprites(images.map((image, index) => ({
			name: selected[index].name,
			width: image.width,
			height: image.height,
		})), gap.value ?? 0, maxWidth.value ?? 1024);
		const canvas = document.createElement('canvas');
		canvas.width = layout.width;
		canvas.height = layout.height;
		const context = canvas.getContext('2d');
		if (!context) {
			throw new Error('Canvas is not available.');
		}
		layout.positions.forEach((position, index) => context.drawImage(images[index], position.x, position.y));
		const blob = await new Promise<Blob>((resolve, reject) => {
			canvas.toBlob(value => value ? resolve(value) : reject(new Error('PNG encoding failed.')), 'image/png');
		});
		preview.value = URL.createObjectURL(blob);
		css.value = spriteCss(layout.positions);
		dimensions.value = layout.width + ' × ' + layout.height + ' px';
	} catch (cause) {
		error.value = String(cause);
	} finally {
		images.forEach(image => image.close());
		busy.value = false;
	}
}
</script>

<template>
	<div>
		<c-card mb-3>
			<p>Images are arranged in rows in their original dimensions. Use PNG, JPEG, WebP or another raster format supported by your browser.</p>
			<label for="sprite-files">Choose images</label>
			<input id="sprite-files" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp" multiple :disabled="busy" @change="selectFiles" />
			<p>{{ files.length }} images selected</p>
			<n-space mb-3>
				<n-form-item label="Maximum width (px)">
					<n-input-number v-model:value="maxWidth" :min="1" :max="8192" :disabled="busy" />
				</n-form-item>
				<n-form-item label="Gap (px)">
					<n-input-number v-model:value="gap" :min="0" :max="100" :disabled="busy" />
				</n-form-item>
			</n-space>
			<c-button :disabled="!files.length || busy" @click="generate">Generate sprite</c-button>
		</c-card>
		<c-alert v-if="error">{{ error }}</c-alert>
		<c-card v-if="preview" title="Sprite sheet">
			<p>{{ dimensions }}</p>
			<img :src="preview" alt="Generated sprite sheet" style="max-width: 100%; height: auto;" />
			<p><a :href="preview" download="sprite.png">Download PNG</a></p>
			<p>Apply both the base class <code>sprite</code> and the generated image class to each element.</p>
			<textarea-copyable :value="css" language="css" download-file-name="sprite.css" />
		</c-card>
	</div>
</template>
