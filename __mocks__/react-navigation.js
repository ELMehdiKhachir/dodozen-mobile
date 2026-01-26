module.exports = {
  useNavigation: () => ({
    navigate: jest.fn(),
    push: jest.fn(),
    pop: jest.fn(),
  }),
  useRoute: () => ({
    params: {},
  }),
};
