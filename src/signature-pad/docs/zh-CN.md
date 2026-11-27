# EnSignaturePad 手写签名板

基于 Varlet `Signature` 与 `Popup` 封装的移动端手写签名组件，支持协议勾选校验、只读回显与 `EnProvider` 全局配置。

### 引入

```js
import { EnSignaturePad } from 'jobsys-explore-next'
```

### 基础用法

```html
<en-button type="primary" @click="padRef.open()">打开签名板</en-button>
<en-signature-pad ref="padRef" agreement="我已阅读并同意相关条款" @save="onSave" />
```

<!-- API:START -->

## API

### Props

| 参数 | 说明 | 类型 | 默认值 | 支持全局覆盖 |
| --- | --- | --- | --- | --- |
| `show` | 是否显示签名弹窗（支持 v-model:show 或调用 open() 方法） | _boolean \| undefined_ | - | 否 |
| `readonly` | 是否只读模式（仅预览 preset 签名） | _Boolean_ | - | 否 |
| `agreement` | 签名确认协议文案，传入时需勾选后才允许保存 | _String_ | - | 否 |
| `preset` | 预设签名 DataURL | _String_ | - | 否 |
| `title` | 弹窗标题 | _String_ | `'请签名'` | 是 |
| `clearText` | 清除按钮文案 | _String_ | `'清除'` | 是 |
| `saveText` | 保存按钮文案 | _String_ | `'保存'` | 是 |
| `closeText` | 只读模式下关闭按钮文案 | _String_ | `'关闭'` | 是 |
| `emptyText` | 空签名提示文案 | _String_ | `'请先完成签名'` | 是 |
| `agreementWarning` | 未勾选协议提示文案 | _String_ | `'请先同意协议'` | 是 |
| `canvasHeight` | 画布高度（px） | _Number_ | `220` | 是 |
| `penColor` | 画笔颜色 | _String_ | `'#1a1a1a'` | 是 |
| `backgroundColor` | 画布背景色 | _String_ | `'rgba(255, 255, 255, 0)'` | 是 |
| `signatureProps` | 透传给 Varlet Signature 的原生属性 | _Partial&lt;SignatureProps&gt;_ | `{}` | 是 |

### EnProvider 全局配置 (`signaturePad`)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `title` | `'请签名'` | 弹窗标题 |
| `clearText` | `'清除'` | 清除按钮文案 |
| `saveText` | `'保存'` | 保存按钮文案 |
| `closeText` | `'关闭'` | 关闭按钮文案（只读模式） |
| `emptyText` | `'请先完成签名'` | 未签名时点击保存的提示文案 |
| `agreementWarning` | `'请先同意协议'` | 未勾选协议时点击保存的提示文案 |
| `canvasHeight` | `220` | 画布高度（px） |
| `penColor` | `'#1a1a1a'` | 画笔颜色 |
| `backgroundColor` | `'rgba(255, 255, 255, 0)'` | 画布背景色 |
| `signatureProps` | `{}` | 透传给 Varlet Signature 的原生属性 |

<!-- API:END -->
