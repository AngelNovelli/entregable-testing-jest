import { Test, TestingModule } from '@nestjs/testing';
import { NotebooksController } from './notebooks.controller';
import { NotebooksService } from './notebooks.service';
import { Notebook } from './entities/notebook.entity';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { HttpException, HttpStatus } from '@nestjs/common';
import { CreateNotebookDto } from './dto/create-notebook.dto';

const mockNotebookRepository = {
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
};

describe('NotebooksController', () => {
    let controller: NotebooksController;
    let service: NotebooksService;
    let repo: Repository<Notebook>; 

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [NotebooksController],
            providers: [
                NotebooksService,
                {
                    provide: getRepositoryToken(Notebook),
                    useValue: mockNotebookRepository,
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
            const expectedResult = [{ id: 1, title: 'Notebook 1', content: 'Content 1' }];
            jest.spyOn(mockNotebookRepository, 'find').mockResolvedValue(expectedResult);
            const result = await controller.findAll();
            expect(result).toEqual(expectedResult);
        });

        it("debería devolver un HttpException", async () => {
            jest.spyOn(mockNotebookRepository, 'find').mockRejectedValue(new Error('DB Error'));
            const expectedError = new HttpException('Error retrieving notebooks', HttpStatus.INTERNAL_SERVER_ERROR);
            await expect(controller.findAll()).rejects.toThrow(expectedError);
        });
    });

    describe('create', () => {
        it("debería crear y devolver una notebook", async () => {
            const createDto: CreateNotebookDto = { title: 'Notebook 1', content: 'Content 1' };
            const expectedResult = { id: 1, title: 'Notebook 1', content: 'Content 1' };
            jest.spyOn(mockNotebookRepository, 'create').mockReturnValue(createDto);
            jest.spyOn(mockNotebookRepository, 'save').mockResolvedValue(expectedResult);
            const result = await controller.create(createDto);
            expect(result).toEqual(expectedResult);
        });

        it("debería devolver un HttpException en caso de error", async () => {
            const createDto: CreateNotebookDto = { title: 'Notebook con falla', content: 'Content 1' };
            jest.spyOn(mockNotebookRepository, 'save').mockRejectedValue(new Error('error en DB'));
            const expectedError = new HttpException('Error creating notebook', HttpStatus.BAD_REQUEST);
            await expect(controller.create(createDto)).rejects.toThrow(expectedError);
        });
    });

});