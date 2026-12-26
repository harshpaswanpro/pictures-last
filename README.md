# Pictures last

> **How many should you make of each print?** Waiting four weeks before ordering the last 40% raised profit by 18%.

Twelve lunch boxes are the same steel box with a different picture on the lid. Before school reopens, some pictures sell out while others stay on the shelf. This project simulates that season and asks when a brand should choose the pictures. You can also be the buyer: watch four weeks of sales in a 3D shop, tap the shelves to order more, and see your season play out.

**[Open the shop](https://harshpaswanpro.github.io/pictures-last/)**

![A sunny shop with twelve shelves of lunch boxes, each shelf with a different picture.](assets/shop.jpg)

![The season at the end. Some shelves are full, and others have a red sold out card.](assets/end.jpg)

## What it found

24,000 boxes, 12 pictures, a season of 26 weeks. Average of 200 simulated seasons:

| Plan | Profit, ₹ lakh | Buyers lost, out of 100 | Finished boxes left over |
|---|---|---|---|
| Order everything once | 120 | 25 | 5,300 |
| Order finished boxes twice | 142 | 15 | 2,900 |
| Buy steel boxes at once, print most lids late | 150 | 10 | 600 |

- **A second order did most of the work.** Waiting for four weeks of sales before ordering the last 40% raised profit by 18%.
- **Printing lids late added another 6%.** It also left about 900 plain boxes, which can take next season's pictures.
- **It depends on the cost of a late lid.** Above about ₹100 extra for each lid, ordering finished boxes twice is better. The same is true if printing takes 9 weeks.
- **Machine learning did not help.** A line trained on 200 past seasons gave almost the same profit as simply using the sales of the last four weeks.

![Profit of the three plans, by the extra cost of each lid printed late](assets/late.png)

## How it works

- `src/prints/model.py` draws what families want, week by week and picture by picture. Every plan meets the same families, so the comparison is fair.
- Nobody knows the popular pictures at the start, so the first boxes are split equally. A plan sees only its own past sales, and a sold-out picture hides how many more people wanted it.
- The second and third plans use the first-order size that worked best for each of them.
- If a picture is sold out, 3 in 10 buyers take another one. The rest leave.
- `web/model.js` runs the same model in the browser. A test checks that it matches Python.
- `web/shop.js`, `web/prints.js` and `web/stage.js` build the 3D shop with three.js. Every texture and picture is made in code.

```
pip install -e ".[dev]"
python -m prints       # about a minute; writes reports/, assets/late.png and web/data.json
pytest -q
npm install && npm run build
```

## Limits

All demand, prices, costs and waiting times are made up (`config.yml`). I had no company data, so the numbers compare plans and do not describe any real brand.

The model assumes that only the lid changes and that lids can be printed near the store. It leaves out the cost of money tied up in stock, minimum orders for each picture, and different sizes.

A practice project by Harsh Paswan. Not connected to any company.

**[See all my projects](https://harshpaswanpro.github.io/)** in one room.
