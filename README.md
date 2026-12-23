# ReelRank

See stats while you browse a creator’s Instagram Reels or TikTok videos. Compare each post with that creator’s median, filter for winners and save a shortlist. ReelRank runs in desktop Chrome without a subscription, API key or build step.

**[Download ZIP](https://github.com/SilkRoadModelsLLC/reelrank/archive/refs/heads/main.zip)** · **[Illustrated setup guide (PDF)](https://github.com/SilkRoadModelsLLC/reelrank/blob/main/ReelRank-Setup.pdf)**

## Install in Chrome

1. Download the ZIP and extract it. On macOS, double-click it. On Windows, right-click and choose **Extract All**.
2. Move the extracted folder to a permanent location such as Documents.
3. Go to `chrome://extensions`, switch on **Developer mode**, then click **Load unpacked**.
4. Select the folder that directly contains `manifest.json` and `grid.js`. In the GitHub download this is usually **reelrank-main**.
5. Check that ReelRank is enabled and refresh your open Instagram and TikTok tabs. Keep the folder in place.

## Find winners

- Open a creator’s **Reels** tab. Stats appear on each tile automatically. An orange badge marks a winner. On TikTok, open a creator’s **Videos** grid.
- Click **Sort Reels** or **Sort videos** in the bottom right, then **Winners**. You can sort by views, likes, comments, engagement, date and other available metrics in either direction.
- Scroll the profile to add posts. **Load 50 more** scrolls the site until at least 50 additional posts appear or loading stops. Use **Stop** to interrupt it. The median changes with the sample.
- Click a cover to open the post. Bookmark a post to add it to **Saved** across profiles. **Copy links** and **Export CSV** follow the current filter and sort order.
- To hide the automatic overlay, switch off **Grid stats** in the results panel. The setting and your winner cutoff persist in this Chrome profile.

## Read the numbers

| Label | Meaning |
| --- | --- |
| **3×** | Three times the median views of the posts loaded for this profile. At a 20,000-view median the default winner cutoff is 60,000 views. At least three known view counts and a positive median are required. |
| **2d** | Approximate age of the post in days. Newer posts have had less time to earn views. |
| **ER** | Engagement rate, calculated as (likes + comments) ÷ views. |
| **~** | Estimated creation time from the post ID when a publication timestamp is unavailable. Scheduled or delayed publication can differ. Times are local on screen and UTC in CSV. |
| **—** | Hidden or missing count. Missing values sort last and export as blank. Some site counts are rounded. |

## Local data and troubleshooting

ReelRank runs on Instagram and TikTok pages to recognize navigation. It reads the profile grid and matching metadata supplied by the page. It has no analytics or backend. The platforms still serve their own content and covers. Saved links, thumbnail URLs, available captions, metrics and preferences are stored in this Chrome profile. Saved comparisons reflect the sample at the time of saving. Thumbnail URLs can expire. Saved posts from a different platform use a placeholder cover.

If results are empty, check the profile itself, sign in on the site if needed and refresh the Reels or Videos grid. A platform layout change may require an update.

To update, replace the extension files **in the same folder**, then click **Reload** on the ReelRank card at `chrome://extensions` and refresh the site. To uninstall, choose **Remove** there. Export your shortlist first if you want a copy.

Independent project. No affiliation with Instagram, TikTok or Meta.
