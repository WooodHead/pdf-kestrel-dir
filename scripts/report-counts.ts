import { categories, engines } from '../src/data/model'
import { budgetCases, pairs } from '../src/data/collections'
import { guideMetas } from '../src/data/questions'
import { engineRates } from '../src/data/rates'
import { SUPPORTED_LOCALES } from '../src/lib/i18n-prefix-seo'

console.log(
  JSON.stringify(
    {
      engines: engines.length,
      categories: categories.length,
      calculable: Object.keys(engineRates).length,
      pairs: pairs.length,
      budgetCases: budgetCases.length,
      guides: guideMetas.length,
      languages: SUPPORTED_LOCALES.length,
    },
    null,
    2,
  ),
)
