import { Test, TestingModule } from '@nestjs/testing';
import { NotebooksController } from './notebooks.controller';
import { NotebooksService } from './notebooks.service';
import { HttpException, HttpStatus } from '@nestjs/common';
import { CreateNotebookDto } from './dto/create-notebook.dto';

const mockNotebooksService = {
  findAll: jest.fn(),
  create: jest.fn(),
};

describe('NotebooksController', () => {
  let controller: NotebooksController;
  let service: NotebooksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotebooksController],
      providers: [
        {
          provide: NotebooksService,
          useValue: mockNotebooksService,
        },
      ],
    }).compile();

    controller = module.get<NotebooksController>(NotebooksController);
    service = module.get<NotebooksService>(NotebooksService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });
    
  describe('findAll', () => {
    it("debería devolver un array de notebooks", async () => {
      const mockNotebooks = [
        { id: 1, title: 'Notebook 1', content: 'Content 1' },
        { id: 2, title: 'Notebook 2', content: 'Content 2' },
      ];
      jest.spyOn(service, 'findAll').mockImplementation(async () => mockNotebooks);
      const result = await controller.findAll();
      expect(result).toBeInstanceOf(Array);
      expect(result).toEqual(mockNotebooks);
      expect(result.length).toBe(2);
    });

    it("debería devolver un HttpException en caso de error", async () => {
      jest.spyOn(service, 'findAll').mockRejectedValue(new Error('error en DB'));
      const expectedError = new HttpException(
        'Error retrieving notebooks',
        HttpStatus.INTERNAL_SERVER_ERROR,
    );
      await expect(controller.findAll()).rejects.toThrow(expectedError);
    });
  });

  describe('create', () => {
    it("debería crear y devolver una notebook", async () => {
      const createDto: CreateNotebookDto = { title: 'Notebook 1', content: 'Content 1' };
      const expectedResult = { id: 1, title: 'Notebook 1', content: 'Content 1' };
      jest.spyOn(service, 'create').mockResolvedValue(expectedResult);
      const result = await controller.create(createDto);
      expect(result).toEqual(expectedResult);
    });

    it("debería devolver un HttpException en caso de error", async () => {
      const createDto: CreateNotebookDto = { title: 'Notebook 1', content: 'Content 1' };
      jest.spyOn(service, 'create').mockRejectedValue(new Error('error en DB'));
      const expectedError = new HttpException(
        'Error creating notebook',
        HttpStatus.BAD_REQUEST,
    );
      await expect(controller.create(createDto)).rejects.toThrow(expectedError);
    });
  });
  
});