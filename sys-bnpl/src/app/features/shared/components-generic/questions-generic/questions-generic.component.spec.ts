import { render } from '../../../../testing.spec-helper';
import { QuestionsGenericComponent } from './questions-generic.component';

describe('QuestionsGenericComponent', () => {
  it('muestra cada pregunta con su respuesta', async () => {
    const questions = [{ question: '¿Llueve?', answer: 'Hoy no.' }];
    const page = await render(QuestionsGenericComponent, { questions }, {});

    expect(page.element.querySelector('summary')?.textContent).toBe('¿Llueve?');
    expect(page.element.querySelector('details p')?.textContent).toBe('Hoy no.');
  });
});
