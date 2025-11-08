import { useEffect, useRef, useState, type ChangeEvent } from 'react';

export default function App() {
	const canvas = useRef<HTMLCanvasElement>(null);
	const input = useRef<HTMLInputElement>(null);

	const [inputResetting, setInputResetting] = useState(false);

	const screenWidthPx = screen.width * devicePixelRatio;
	const screenHeightPx = screen.height * devicePixelRatio;
	const availTopPx = ('availTop' in screen ? Number(screen.availTop) : 40) * devicePixelRatio;

	const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);
	const originalFile = useRef<File | null>(null);

	const [width, setWidth] = useState(screenWidthPx);
	const [height, setHeight] = useState(screenHeightPx);
	const [position, setPosition] = useState(0.5);
	const [coverage, setCoverage] = useState(availTopPx);
	const [color, setColor] = useState('#000000');

	function handleFileChange(event: ChangeEvent) {
		if (!(event.target instanceof HTMLInputElement)) return;

		originalFile.current = event.target.files?.[0] ?? null;

		setInputResetting(true);
		setTimeout(setInputResetting, 0, false);

		if (!originalFile.current) return;

		createImageBitmap(originalFile.current).then(newBitmap => {
			setBitmap(newBitmap);
		});
	}

	useEffect(function updateCanvas() {
		if (!canvas.current) return;
		const ctx = canvas.current.getContext('2d');
		if (!ctx) return;

		canvas.current.width = width;
		canvas.current.height = height;

		if (!bitmap) {
			ctx.clearRect(0, 0, width, height);
			return;
		}

		const scale = Math.max(width / bitmap.width, height / bitmap.height);
		const x = (bitmap.width * scale - width) * position * -1;
		const y = (bitmap.height * scale - height) * position * -1;
		ctx.drawImage(bitmap, x, y, bitmap.width * scale, bitmap.height * scale);

		ctx.fillStyle = color;
		ctx.fillRect(0, 0, width, coverage);
	}, [bitmap, color, coverage, height, position, width]);

	function saveCanvas() {
		if (!canvas.current || !originalFile.current) return;
		const nameChunks = originalFile.current.name.split('.');
		nameChunks.splice(-1, 0, 'no-notch');

		const link = document.createElement('a');
		link.href = canvas.current?.toDataURL(`image/${nameChunks.at(-1)}`);
		link.download = nameChunks.join('.');
		link.click();
	}

	return <>
		<header>
			<h1>MacBook wallpaper notch hider</h1>

			<div className="controls" style={{ justifyContent: 'center' }}>
				<button
					type="button"
					onClick={() => input.current?.click()}
				>
					<span style={{ fontSize: '3em' }}>🏞️</span>
					<br />
					Choose file…
				</button>

				<button
					type="button"
					disabled={!bitmap}
					onClick={saveCanvas}
				>
					<span style={{ fontSize: '3em' }}>💾</span>
					<br />
					Save as...
				</button>
			</div>

			{!inputResetting && (
				<input
					ref={input}
					type="file"
					tabIndex={-1}
					className="file-input"
					onChange={handleFileChange}
				/>
			)}
		</header>

		<hr />

		<main>
			<div className="controls">
				<span>
					<label>Width</label> {' '}
					<input
						type="number"
						min={0}
						step={1}
						value={width}
						onChange={event => setWidth(parseFloat(event.currentTarget.value))}
					/>{' '}
					×{' '}
					<label>height</label> {' '}
					<input
						type="number"
						min={0}
						step={1}
						value={height}
						onChange={event => setHeight(parseFloat(event.currentTarget.value))}
					/>{' '}
					<button
						type="button"
						aria-pressed={width === screenWidthPx && height === screenHeightPx || undefined}
						onClick={() => { setWidth(screenWidthPx); setHeight(screenHeightPx); }}
					>
						Match screen
					</button>{' '}
				</span>

				<span>
					Align{' '}
					<button
						type="button"
						aria-pressed={position === 0 || undefined}
						onClick={() => setPosition(0)}
					>
							Start
					</button>{' '}
					<button
						type="button"
						aria-pressed={position === 0.5 || undefined}
						onClick={() => setPosition(0.5)}
					>
							Center
					</button>{' '}
					<button
						type="button"
						aria-pressed={position === 1 || undefined}
						onClick={() => setPosition(1)}
					>
						End
					</button>
				</span>{' '}

				<span>
					<label>Notch</label>{' '}
					<input
						type="number"
						min={0}
						step={1}
						value={coverage}
						onChange={event => setCoverage(event.target.valueAsNumber)}
					/>{' '}

					<label>Color</label> {' '}
					<input
						type="color"
						value={color}
						onChange={event => setColor(event.target.value)}
					/>
				</span>
			</div>

			<hr />

			<div className="output">
				<canvas ref={canvas} />
			</div>
		</main>
	</>;
}
